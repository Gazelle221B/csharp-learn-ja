using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R11 = CSharpLearn.Rendering.Transparency;
using R11Editor = CSharpLearn.Rendering.Transparency.Editor;

namespace UnityVerify
{
    public sealed class Rendering11Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousSun = RenderSettings.sun;
            previousMode = RenderSettings.ambientMode;
            previousAmbient = RenderSettings.ambientLight;
            previousProbe = RenderSettings.ambientProbe;
            previousReflectionMode = RenderSettings.defaultReflectionMode;
            previousReflection = RenderSettings.customReflectionTexture;
            Ambient(Color.black);
            RenderSettings.sun = null;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = Track(Uniform(Color.black));
        }

        [TearDown] public void TearDown()
        {
            // 先に破棄します。シーンの OnDestroy が描画の設定を書き戻すので、テスト前の設定はその後で戻します。
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            ShaderUtil.allowAsyncCompilation = previousAsync;
            RenderSettings.sun = previousSun;
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbient;
            RenderSettings.ambientProbe = previousProbe;
            RenderSettings.defaultReflectionMode = previousReflectionMode;
            RenderSettings.customReflectionTexture = previousReflection;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        // 平らな環境光を、シェーダーが読む球面調和（SampleSH）にも書き込みます。
        static void Ambient(Color color)
        {
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = color;
            var probe = new SphericalHarmonicsL2();
            probe.AddAmbientLight(color);
            RenderSettings.ambientProbe = probe;
        }

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        // 画面の色を、色を混ぜた空間（Gamma ならそのまま、Linear ならリニア）の値へ戻します。
        static Color Shaded(Color c) => IsLinear ? c.linear : c;

        static Cubemap Uniform(Color color)
        {
            var cube = new Cubemap(8, TextureFormat.RGBA32, true);
            var pixels = new Color[64];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = color;
            for (int face = 0; face < 6; face++) cube.SetPixels(pixels, (CubemapFace)face);
            cube.Apply(true);
            return cube;
        }

        // 16 × 16 の画像です。左半分と右半分で色を変えます。Point で読むので、境目はぼけません。
        Texture2D Halves(Color left, Color right)
        {
            var texture = Track(new Texture2D(16, 16, TextureFormat.RGBA32, false, false)
            {
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Repeat,
            });
            var pixels = new Color[256];
            for (int y = 0; y < 16; y++)
            {
                for (int x = 0; x < 16; x++) pixels[y * 16 + x] = x < 8 ? left : right;
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        // 非アクティブのまま付けた部品では Awake も OnDestroy も走りません。作ったマテリアルは後片付けの一覧に入れます。
        Material NewMaterial(R11.RenderingMode mode, R11.ReflectionMode reflections = R11.ReflectionMode.Off)
        {
            var host = Track(new GameObject("Rendering 11 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R11.Rendering11Scene>();
            helper.reflectionMode = reflections;
            Material material = helper.CreateMaterial(Color.white, 0f, 0f);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけ");
            R11.TransparencyKeywords.SetRenderingMode(material, mode);
            return material;
        }

        Renderer NewQuad(Material material, Vector3 position, Quaternion rotation, float scale = 1f)
        {
            var shape = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, rotation);
            shape.transform.localScale = Vector3.one * scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return renderer;
        }

        Renderer NewQuad(Material material) => NewQuad(material, Vector3.zero, Quaternion.identity);

        Camera NewCamera(Vector3 position, Quaternion rotation, float halfSize, Color background)
        {
            var camera = Track(new GameObject("Rendering 11 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, rotation);
            camera.orthographic = true;
            camera.orthographicSize = halfSize;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 20f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = background;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;
            return camera;
        }

        // −Z 側から +Z を向いて見る正射影カメラです。大きさ 1 の板がちょうど画面に収まります。
        Camera NewCamera(Color background) => NewCamera(new Vector3(0f, 0f, -4f), Quaternion.identity, 0.5f, background);

        Light NewLight(Quaternion rotation, LightShadows shadows)
        {
            var light = Track(new GameObject("Rendering 11 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = rotation;
            light.intensity = 1f;
            light.color = Color.white;
            light.shadows = shadows;
            light.shadowStrength = 1f;
            RenderSettings.sun = light;
            return light;
        }

        void SkyProbe(Color color)
        {
            var probe = Track(new GameObject("Rendering 11 sky probe")).AddComponent<ReflectionProbe>();
            probe.transform.position = Vector3.zero;
            probe.size = Vector3.one * 20f;
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = Track(Uniform(color));
            probe.boxProjection = false;
        }

        Texture2D Read(RenderTexture target)
        {
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(target.width, target.height, TextureFormat.RGBA32, false));
            RenderTexture.active = target;
            image.ReadPixels(new Rect(0, 0, target.width, target.height), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        Texture2D Read(Camera camera) => Read(camera.targetTexture);

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        static int Pixel(float u, int size = Size) => Mathf.Clamp(Mathf.FloorToInt(u * size), 0, size - 1);

        // 範囲の平均の色です（Shaded で、色を混ぜた空間の値に戻します）。
        static Color Average(Texture2D image, float u0, float v0, float u1, float v1)
        {
            Color sum = Color.clear;
            int count = 0;
            for (int y = Pixel(v0, image.height); y <= Pixel(v1, image.height); y++)
            {
                for (int x = Pixel(u0, image.width); x <= Pixel(u1, image.width); x++)
                {
                    sum += Shaded(image.GetPixel(x, y));
                    count++;
                }
            }
            return sum / count;
        }

        static Color Left(Texture2D image) => Average(image, 0.1f, 0.3f, 0.4f, 0.7f);

        static Color Right(Texture2D image) => Average(image, 0.6f, 0.3f, 0.9f, 0.7f);

        static Color Middle(Texture2D image) => Average(image, 0.3f, 0.3f, 0.7f, 0.7f);

        [Test] public void RD11_シェーダーは描画モードのキーワードと切り抜きの値を持ちインスペクターが描く順番と混ぜ方をそろえる()
        {
            Debug.Log($"Rendering11 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R11.Rendering11Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            int cutoff = shader.FindPropertyIndex("_Cutoff");
            Assert.That(cutoff, Is.GreaterThanOrEqualTo(0));
            Assert.That(shader.GetPropertyRangeLimits(cutoff), Is.EqualTo(new Vector2(0f, 1f)));
            Assert.That(shader.GetPropertyDefaultFloatValue(cutoff), Is.EqualTo(0.5f));
            foreach (string property in new[] { "_SrcBlend", "_DstBlend", "_ZWrite" })
            {
                int index = shader.FindPropertyIndex(property);
                Assert.That(index, Is.GreaterThanOrEqualTo(0), property);
                Assert.That(shader.GetPropertyFlags(index) & ShaderPropertyFlags.HideInInspector, Is.EqualTo(ShaderPropertyFlags.HideInInspector), property);
            }
            foreach (string keyword in new[] { "_RENDERING_CUTOUT", "_RENDERING_FADE", "_RENDERING_TRANSPARENT", "_SMOOTHNESS_ALBEDO" })
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R11Editor.MyLightingShaderGUI).FullName));

            Material material = NewMaterial(R11.RenderingMode.Opaque);
            Assert.That(material.passCount, Is.EqualTo(3), "光を計算するパス、影を落とすパス、深さだけを書くパス");
            Assert.That(material.FindPass("ShadowCaster"), Is.GreaterThanOrEqualTo(0));
            Assert.That(material.FindPass("DepthOnly"), Is.GreaterThanOrEqualTo(0));

            // 描画モードごとの、描く順番・種類の札・色の混ぜ方・深さの書き込みです。
            var expected = new (R11.RenderingMode mode, int queue, string type, BlendMode src, BlendMode dst, float zWrite, string keyword)[]
            {
                (R11.RenderingMode.Opaque, 2000, "Opaque", BlendMode.One, BlendMode.Zero, 1f, null),
                (R11.RenderingMode.Cutout, 2450, "TransparentCutout", BlendMode.One, BlendMode.Zero, 1f, "_RENDERING_CUTOUT"),
                (R11.RenderingMode.Fade, 3000, "Transparent", BlendMode.SrcAlpha, BlendMode.OneMinusSrcAlpha, 0f, "_RENDERING_FADE"),
                (R11.RenderingMode.Transparent, 3000, "Transparent", BlendMode.One, BlendMode.OneMinusSrcAlpha, 0f, "_RENDERING_TRANSPARENT"),
            };
            foreach (var row in expected)
            {
                R11.TransparencyKeywords.SetRenderingMode(material, row.mode);
                Assert.That(R11.TransparencyKeywords.GetRenderingMode(material), Is.EqualTo(row.mode));
                Assert.That(material.renderQueue, Is.EqualTo(row.queue), $"{row.mode} の RenderQueue");
                Assert.That(material.GetTag("RenderType", false), Is.EqualTo(row.type), $"{row.mode} の RenderType");
                Assert.That(material.GetFloat("_SrcBlend"), Is.EqualTo((float)row.src), $"{row.mode} の _SrcBlend");
                Assert.That(material.GetFloat("_DstBlend"), Is.EqualTo((float)row.dst), $"{row.mode} の _DstBlend");
                Assert.That(material.GetFloat("_ZWrite"), Is.EqualTo(row.zWrite), $"{row.mode} の _ZWrite");
                foreach (string keyword in new[] { "_RENDERING_CUTOUT", "_RENDERING_FADE", "_RENDERING_TRANSPARENT" })
                    Assert.That(material.IsKeywordEnabled(keyword), Is.EqualTo(keyword == row.keyword), $"{row.mode} の {keyword}");
            }
            Assert.That((int)RenderQueue.AlphaTest, Is.EqualTo(2450));
            Assert.That((int)RenderQueue.Transparent, Is.EqualTo(3000));

            // キーワードだけが Fade になり、描く順番や混ぜ方が不透明のままのマテリアルです（前の版で作った場面）。
            // ValidateMaterial は、キーワードから描画モードを読み直して、残りの設定をそろえます。
            Material stale = NewMaterial(R11.RenderingMode.Opaque);
            R11.TransparencyKeywords.SetKeyword(stale, "_RENDERING_FADE", true);
            Assert.That(stale.renderQueue, Is.EqualTo(2000));
            var gui = new R11Editor.MyLightingShaderGUI();
            gui.ValidateMaterial(stale);
            Assert.That(stale.renderQueue, Is.EqualTo(3000));
            Assert.That(stale.GetFloat("_SrcBlend"), Is.EqualTo((float)BlendMode.SrcAlpha));
            Assert.That(stale.GetFloat("_ZWrite"), Is.EqualTo(0f));
            Assert.That(stale.GetTag("RenderType", false), Is.EqualTo("Transparent"));

            var editor = (MaterialEditor)UnityEditor.Editor.CreateEditor(new Object[] { material, stale });
            try
            {
                Assert.That(editor.customShaderGUI, Is.InstanceOf<R11Editor.MyLightingShaderGUI>());
                Assert.That(editor.targets, Has.Length.EqualTo(2));
            }
            finally
            {
                Object.DestroyImmediate(editor);
            }
        }

        [UnityTest] public IEnumerator RD11_切り抜きは閾値より小さいαの所を消し影と深さでも同じ所が抜ける()
        {
            // 1. 見た目：左半分 α 0.3、右半分 α 0.8 の白い画像です。後ろは青で塗ります。
            Ambient(new Color(0.5f, 0.5f, 0.5f));
            Material material = NewMaterial(R11.RenderingMode.Cutout);
            material.SetTexture("_MainTex", Halves(new Color(1f, 1f, 1f, 0.3f), new Color(1f, 1f, 1f, 0.8f)));
            Renderer quad = NewQuad(material);
            Camera camera = NewCamera(Color.blue);

            var results = new List<string>();
            foreach (var (cutoff, smoothnessFromAlbedo, opaque, leftCut) in new[]
            {
                (0.5f, false, false, true),
                (0.2f, false, false, false),
                // なめらかさを色の画像の A から読むとき、A は α に使わないので、どちらも切り抜かれません。
                (0.5f, true, false, false),
                // Opaque では clip がないので、α が小さくても描きます。
                (0.5f, false, true, false),
            })
            {
                material.SetFloat("_Cutoff", cutoff);
                R11.TransparencyKeywords.SetSmoothnessSource(material,
                    smoothnessFromAlbedo ? R11.SmoothnessSource.Albedo : R11.SmoothnessSource.Uniform);
                R11.TransparencyKeywords.SetRenderingMode(material, opaque ? R11.RenderingMode.Opaque : R11.RenderingMode.Cutout);
                yield return Frames();
                Texture2D image = Read(camera);
                Color left = Left(image), right = Right(image);
                results.Add($"閾値 {cutoff}{(smoothnessFromAlbedo ? "・A はなめらかさ" : "")}{(opaque ? "・Opaque" : "")}: 左 {left} 右 {right}");
                Assert.That(right.r, Is.GreaterThan(0.2f), "α 0.8 の右半分はいつも描く");
                if (leftCut)
                {
                    Assert.That(left.r, Is.LessThan(0.01f), "切り抜いた所は後ろの青が見える");
                    Assert.That(left.b, Is.GreaterThan(0.98f));
                }
                else
                {
                    Assert.That(left.r, Is.EqualTo(right.r).Within(0.02f), "切り抜かない所は右と同じ灰色");
                }
            }
            TestContext.WriteLine(string.Join("\n", results));
            R11.TransparencyKeywords.SetSmoothnessSource(material, R11.SmoothnessSource.Uniform);
            R11.TransparencyKeywords.SetRenderingMode(material, R11.RenderingMode.Cutout);
            material.SetFloat("_Cutoff", 0.5f);

            // 2. 深さだけを書くパス（DepthOnly）を、同じ板とカメラで描きます。切り抜いた所は深さが 0（消したまま）です。
            var depth = Track(new RenderTexture(64, 64, 24, RenderTextureFormat.ARGB32));
            depth.Create();
            var commands = new CommandBuffer { name = "Rendering 11 depth only" };
            commands.SetRenderTarget(depth);
            commands.ClearRenderTarget(true, true, Color.clear);
            commands.SetViewProjectionMatrices(camera.worldToCameraMatrix, camera.projectionMatrix);
            commands.DrawRenderer(quad, material, 0, material.FindPass("DepthOnly"));
            Graphics.ExecuteCommandBuffer(commands);
            commands.Release();
            Texture2D depthImage = Read(depth);
            float leftDepth = depthImage.GetPixel(16, 32).r, rightDepth = depthImage.GetPixel(48, 32).r;
            TestContext.WriteLine($"DepthOnly の R: 左（α 0.3）{leftDepth:F3}、右（α 0.8）{rightDepth:F3}");
            Assert.That(leftDepth, Is.EqualTo(0f), "切り抜いた所は深さを書かない");
            Assert.That(rightDepth, Is.GreaterThan(0.05f), "残した所は深さを書く");

            // 3. 影：真上から光を当て、高さ 1.5 に浮かせた板の影を床に落とします。板は影だけを落とし、カメラには写しません。
            Object.DestroyImmediate(quad.gameObject);
            Ambient(Color.black);
            NewLight(Quaternion.Euler(90f, 0f, 0f), LightShadows.Hard);
            Renderer caster = NewQuad(material, new Vector3(0f, 1.5f, 0f), Quaternion.Euler(90f, 0f, 0f), 2f);
            caster.shadowCastingMode = ShadowCastingMode.ShadowsOnly;
            Material floorMaterial = NewMaterial(R11.RenderingMode.Opaque);
            NewQuad(floorMaterial, Vector3.zero, Quaternion.Euler(90f, 0f, 0f), 4f);
            Object.DestroyImmediate(camera.gameObject);
            Camera floorCamera = NewCamera(new Vector3(0f, 6f, 0f), Quaternion.Euler(90f, 0f, 0f), 2f, Color.black);
            yield return Frames();
            Texture2D shadow = Read(floorCamera);
            // 板は x = −1〜1、床の画面は x = −2〜2 です。左半分の真下は u = 0.3、右半分の真下は u = 0.7 です。
            float underLeft = Average(shadow, 0.28f, 0.4f, 0.34f, 0.6f).r;
            float underRight = Average(shadow, 0.66f, 0.4f, 0.72f, 0.6f).r;
            float outside = Average(shadow, 0.05f, 0.4f, 0.12f, 0.6f).r;
            TestContext.WriteLine($"Cutout の影: 左の真下 {underLeft:F3}、右の真下 {underRight:F3}、板の外 {outside:F3}");
            Assert.That(outside, Is.GreaterThan(0.5f), "板の外は日が当たる");
            Assert.That(underLeft, Is.EqualTo(outside).Within(0.02f), "切り抜いた所からは光が通る");
            Assert.That(underRight, Is.LessThan(0.02f), "残した所は影になる");

            // Opaque にすると、α が小さい所も影を落とします。
            R11.TransparencyKeywords.SetRenderingMode(material, R11.RenderingMode.Opaque);
            yield return Frames();
            shadow = Read(floorCamera);
            float opaqueLeft = Average(shadow, 0.28f, 0.4f, 0.34f, 0.6f).r;
            TestContext.WriteLine($"Opaque の影: 左の真下 {opaqueLeft:F3}");
            Assert.That(opaqueLeft, Is.LessThan(0.02f), "Opaque は全体が影を落とす");
        }

        [UnityTest] public IEnumerator RD11_Fadeは反射ごと薄くなりTransparentは透けても反射が残る()
        {
            // 光源なし・環境光なしで、灰色の空の映り込みだけが色になる板です。後ろは青で塗ります。
            // 映り込みは灰色なので、赤の値は「板から来た光」、青 − 赤は「後ろから透けた光」です。
            SkyProbe(new Color(0.6f, 0.6f, 0.6f));
            Material material = NewMaterial(R11.RenderingMode.Opaque, R11.ReflectionMode.URP);
            material.SetFloat("_Metallic", 0.5f);
            material.SetFloat("_Smoothness", 1f);
            NewQuad(material);
            Camera camera = NewCamera(Color.blue);
            yield return Frames();
            Color opaque = Middle(Read(camera));
            // Gamma では 0.314、Linear では 0.147 でした（Linear は混ぜる前の値が小さくなります）。
            Assert.That(opaque.r, Is.GreaterThan(0.1f), "映り込みが写る");
            Assert.That(opaque.b - opaque.r, Is.LessThan(0.01f), "不透明なので後ろの青は見えない");

            var lines = new List<string> { $"Opaque: {opaque}" };
            // 金属度 0.5 の反射の割合は 1 − 0.96 × 0.5 = 0.52 です。
            // _Metallic には [Gamma] が付いているので、Linear ではシェーダーに 0.5 をリニアに直した値（約 0.21）が届きます。
            float metallic = QualitySettings.activeColorSpace == ColorSpace.Linear ? Mathf.GammaToLinearSpace(0.5f) : 0.5f;
            float reflectivity = 1f - 0.96f * (1f - metallic);
            foreach (float alpha in new[] { 0.25f, 0.75f })
            {
                material.SetColor("_Tint", new Color(1f, 1f, 1f, alpha));
                R11.TransparencyKeywords.SetRenderingMode(material, R11.RenderingMode.Fade);
                yield return Frames();
                Color fade = Middle(Read(camera));
                R11.TransparencyKeywords.SetRenderingMode(material, R11.RenderingMode.Transparent);
                yield return Frames();
                Color transparent = Middle(Read(camera));
                float adjusted = reflectivity + alpha * (1f - reflectivity);
                lines.Add($"α {alpha}: Fade {fade}（映り込み ×{fade.r / opaque.r:F3}、透け {fade.b - fade.r:F3}）、" +
                    $"Transparent {transparent}（映り込み ×{transparent.r / opaque.r:F3}、透け {transparent.b - transparent.r:F3}、α' {adjusted:F2}）");
                // Fade：映り込みも α 倍になり、後ろは 1 − α だけ透けます。
                Assert.That(fade.r / opaque.r, Is.EqualTo(alpha).Within(0.06f), "Fade は映り込みも薄くなる");
                Assert.That(fade.b - fade.r, Is.EqualTo(1f - alpha).Within(0.03f), "Fade は 1 − α だけ後ろが透ける");
                // Transparent：映り込みはそのまま残り、後ろは 1 − α' だけ透けます（α' = 反射の割合 ＋ α × (1 − 反射の割合)）。
                Assert.That(transparent.r / opaque.r, Is.EqualTo(1f).Within(0.06f), "Transparent は映り込みが残る");
                Assert.That(transparent.b - transparent.r, Is.EqualTo(1f - adjusted).Within(0.03f), "反射が強いほど後ろを隠す");
                Assert.That(transparent.b - transparent.r, Is.GreaterThan(0.1f), "それでも後ろは透ける");
            }
            TestContext.WriteLine(string.Join("\n", lines));
        }

        [UnityTest] public IEnumerator RD11_透明な物は後ろから描き深さを書くと後ろの物が消える()
        {
            // 色は発光だけで付けます（色の画像は黒、光も環境光もなし）。赤い板が手前、緑の板が奥で、どちらも α 0.5 です。
            Material near = NewMaterial(R11.RenderingMode.Fade);
            Material far = NewMaterial(R11.RenderingMode.Fade);
            near.SetColor("_Tint", new Color(0f, 0f, 0f, 0.5f));
            far.SetColor("_Tint", new Color(0f, 0f, 0f, 0.5f));
            near.SetColor("_EmissionColor", Color.red);
            far.SetColor("_EmissionColor", Color.green);
            NewQuad(near, new Vector3(0f, 0f, -1f), Quaternion.identity);
            NewQuad(far, new Vector3(0f, 0f, 1f), Quaternion.identity);
            Camera camera = NewCamera(Color.black);

            // 1. 同じ RenderQueue（3000）なら、URP は遠い物から描きます。奥の緑の上に、手前の赤が重なります。
            yield return Frames();
            Color sorted = Middle(Read(camera));
            // 2. 奥の板の番号を 3001 にして、わざと手前の板より後に描きます。深さを書かないので、緑は赤の上に重なります。
            far.renderQueue = 3001;
            yield return Frames();
            Color wrongOrder = Middle(Read(camera));
            // 3. 同じ順番のまま、手前の板が深さを書くと、後から描く奥の板は「手前に何かある」と判断されて消えます。
            near.SetFloat("_ZWrite", 1f);
            yield return Frames();
            Color depthWritten = Middle(Read(camera));
            TestContext.WriteLine($"後ろから: {sorted}、順番が逆: {wrongOrder}、逆で手前が深さを書く: {depthWritten}");

            // 後ろから：赤 0.5、緑 0.5 × 0.5 = 0.25。
            Assert.That(sorted.r, Is.EqualTo(0.5f).Within(0.03f));
            Assert.That(sorted.g, Is.EqualTo(0.25f).Within(0.03f));
            // 順番が逆：緑 0.5、赤 0.5 × 0.5 = 0.25。手前にあるはずの赤が、奥の緑の下に見えます。
            Assert.That(wrongOrder.r, Is.EqualTo(0.25f).Within(0.03f));
            Assert.That(wrongOrder.g, Is.EqualTo(0.5f).Within(0.03f));
            // 逆の順番で深さを書くと、奥の緑は描かれません。
            Assert.That(depthWritten.r, Is.EqualTo(0.5f).Within(0.03f));
            Assert.That(depthWritten.g, Is.LessThan(0.01f), "深さを書いた手前の板の後ろは描かれない");
        }

        [UnityTest] public IEnumerator RD11_シーンは4つの描画モードの球を並べ設定を反映し作った物だけを破棄する()
        {
            var scene = R11.Rendering11Scene.Create(R11.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空、まだら模様、市松模様、縦縞の4枚の画像と、床・壁・4つの球の6つのマテリアルです。
            Assert.That(owned, Has.Count.EqualTo(10));
            Assert.That(scene.Materials, Has.Count.EqualTo(6));
            Assert.That(scene.Spheres.Count, Is.EqualTo(4));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            int[] queues = { 2000, 2450, 3000, 3000 };
            for (int i = 0; i < 4; i++)
            {
                Material material = scene.Spheres[i].sharedMaterial;
                Assert.That(R11.TransparencyKeywords.GetRenderingMode(material), Is.EqualTo((R11.RenderingMode)i));
                Assert.That(material.renderQueue, Is.EqualTo(queues[i]));
                Assert.That(material.GetTexture("_MainTex"), Is.SameAs(scene.SpotTexture));
                Assert.That(scene.Spheres[i].shadowCastingMode, Is.EqualTo(i < 2 ? ShadowCastingMode.On : ShadowCastingMode.Off),
                    "この回では、Fade と Transparent の球は影を落とさない");
            }
            Assert.That(R11.TransparencyKeywords.GetRenderingMode(scene.FloorRenderer.sharedMaterial), Is.EqualTo(R11.RenderingMode.Opaque));
            Assert.That(R11.TransparencyKeywords.GetRenderingMode(scene.WallRenderer.sharedMaterial), Is.EqualTo(R11.RenderingMode.Opaque));

            // まだら模様の α は 0 から 1 まで散らばり、閾値 0.5 で半分ほどが切り抜かれます。
            int cut = 0;
            float lowest = 1f, highest = 0f;
            for (int y = 0; y < R11.Rendering11Scene.TextureSize; y++)
            {
                for (int x = 0; x < R11.Rendering11Scene.TextureSize; x++)
                {
                    float a = R11.Rendering11Scene.SpotAlpha(x, y, R11.Rendering11Scene.TextureSize);
                    lowest = Mathf.Min(lowest, a);
                    highest = Mathf.Max(highest, a);
                    if (a < 0.5f) cut++;
                }
            }
            float cutFraction = cut / (float)(R11.Rendering11Scene.TextureSize * R11.Rendering11Scene.TextureSize);
            TestContext.WriteLine($"まだら模様の α: 最小 {lowest:F2}、最大 {highest:F2}、0.5 未満 {cutFraction:P0}");
            Assert.That(lowest, Is.LessThan(0.05f));
            Assert.That(highest, Is.GreaterThan(0.95f));
            Assert.That(cutFraction, Is.InRange(0.3f, 0.7f));

            scene.alphaCutoff = 0.3f;
            scene.tintAlpha = 0.6f;
            scene.transparentShadows = true;
            scene.ApplySettings();
            foreach (Renderer sphere in scene.Spheres)
            {
                Assert.That(sphere.sharedMaterial.GetFloat("_Cutoff"), Is.EqualTo(0.3f).Within(1e-5f));
                Assert.That(sphere.sharedMaterial.GetColor("_Tint").a, Is.EqualTo(0.6f).Within(1e-5f));
                Assert.That(sphere.shadowCastingMode, Is.EqualTo(ShadowCastingMode.On));
            }
            yield return null;

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.sun == null, Is.True, "破棄した光は sun から外す");
            Assert.That(RenderSettings.ambientLight, Is.EqualTo(Color.black), "環境光の設定を元に戻す");
            Assert.That(RenderSettings.customReflectionTexture, Is.Not.SameAs(scene.SkyCubemap));
        }
    }
}
