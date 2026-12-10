using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R12 = CSharpLearn.Rendering.SemitransparentShadows;
using R12Editor = CSharpLearn.Rendering.SemitransparentShadows.Editor;

namespace UnityVerify
{
    public sealed class Rendering12Tests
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
        int? previousShadowResolution;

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
            // 環境光を黒にして、影のある所は光が 0 になるようにします。
            Ambient(Color.black);
            RenderSettings.sun = null;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = Track(Uniform(Color.black));
        }

        [TearDown] public void TearDown()
        {
            RestoreShadowResolution();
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

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        // 検証用の URP アセットの主ライトの影の画像は 2048 画素です。点の大きさを比べる間だけ変えて、必ず元に戻します。
        void SetShadowResolution(int resolution)
        {
            if (previousShadowResolution == null) previousShadowResolution = Pipeline.mainLightShadowmapResolution;
            Pipeline.mainLightShadowmapResolution = resolution;
        }

        void RestoreShadowResolution()
        {
            if (previousShadowResolution == null) return;
            Pipeline.mainLightShadowmapResolution = previousShadowResolution.Value;
            previousShadowResolution = null;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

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

        Material NewMaterial(R12.RenderingMode mode)
        {
            var host = Track(new GameObject("Rendering 12 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R12.Rendering12Scene>();
            helper.reflectionMode = R12.ReflectionMode.Off;
            Material material = helper.CreateMaterial(Color.white, 0f, 0f);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけ");
            R12.SemitransparentShadowKeywords.SetRenderingMode(material, mode);
            return material;
        }

        Renderer NewQuad(Material material, Vector3 position, Quaternion rotation, float scale)
        {
            var shape = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, rotation);
            shape.transform.localScale = Vector3.one * scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            return renderer;
        }

        // 真上から光を当て、高さ 1.5 に浮かせた板（一辺 2）の影を、一辺 4 の床に落とします。
        // 板は影だけを落とし、カメラには写しません。カメラは真上から床全体を見ます（画面の右が +X）。
        Camera ShadowStage(Material caster, Material floor, out Renderer casterRenderer, float halfSize = 2f, float far = 20f)
        {
            NewLight(Quaternion.Euler(90f, 0f, 0f));
            casterRenderer = NewQuad(caster, new Vector3(0f, 1.5f, 0f), Quaternion.Euler(90f, 0f, 0f), 2f);
            casterRenderer.shadowCastingMode = ShadowCastingMode.ShadowsOnly;
            Renderer floorRenderer = NewQuad(floor, Vector3.zero, Quaternion.Euler(90f, 0f, 0f), 4f);
            floorRenderer.shadowCastingMode = ShadowCastingMode.Off;
            return NewCamera(new Vector3(0f, 6f, 0f), Quaternion.Euler(90f, 0f, 0f), halfSize, far);
        }

        Camera NewCamera(Vector3 position, Quaternion rotation, float halfSize, float far = 20f)
        {
            var camera = Track(new GameObject("Rendering 12 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, rotation);
            camera.orthographic = true;
            camera.orthographicSize = halfSize;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = far;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;
            return camera;
        }

        Light NewLight(Quaternion rotation)
        {
            var light = Track(new GameObject("Rendering 12 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = rotation;
            light.intensity = 1f;
            light.color = Color.white;
            // ディザの点をぼかさずに数えるため、ぼかしのない影にします。
            light.shadows = LightShadows.Hard;
            light.shadowStrength = 1f;
            RenderSettings.sun = light;
            return light;
        }

        Texture2D Read(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(Size, Size, TextureFormat.RGB24, false));
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        static float Average(Texture2D image, float u0, float v0, float u1, float v1)
        {
            float sum = 0f;
            int count = 0;
            for (int y = Pixel(v0); y <= Pixel(v1); y++)
            {
                for (int x = Pixel(u0); x <= Pixel(u1); x++)
                {
                    sum += Luma(Shaded(image.GetPixel(x, y)));
                    count++;
                }
            }
            return sum / count;
        }

        // 影の濃さ：1 −（影の中の明るさ ÷ 日の当たる所の明るさ）。0 は影なし、1 は真っ暗です。
        // 影の中の明るさは、光が届いた画素の割合に比例します（環境光は黒）。
        static float Darkness(Texture2D image, float u0, float u1)
        {
            float lit = Average(image, 0.03f, 0.2f, 0.12f, 0.8f);
            return 1f - Average(image, u0, 0.32f, u1, 0.68f) / Mathf.Max(1e-4f, lit);
        }

        // 板の真下（板は床の画面の u = 0.25〜0.75）です。端の 1 画素ぶんのずれを避けて、少し内側を測ります。
        static float DarknessUnder(Texture2D image) => Darkness(image, 0.3f, 0.7f);

        static float DarknessUnderLeft(Texture2D image) => Darkness(image, 0.29f, 0.46f);

        static float DarknessUnderRight(Texture2D image) => Darkness(image, 0.54f, 0.71f);

        // 横1行ごとに、明るさが平均をまたぐ回数を数えて足します。点が細かいほど多くなります。
        static int Crossings(Texture2D image, float u0, float u1, float v0, float v1)
        {
            int crossings = 0;
            for (int y = Pixel(v0); y <= Pixel(v1); y++)
            {
                float mean = 0f;
                int count = 0;
                for (int x = Pixel(u0); x <= Pixel(u1); x++)
                {
                    mean += Luma(Shaded(image.GetPixel(x, y)));
                    count++;
                }
                mean /= count;
                bool? above = null;
                for (int x = Pixel(u0); x <= Pixel(u1); x++)
                {
                    bool now = Luma(Shaded(image.GetPixel(x, y))) > mean;
                    if (above.HasValue && above.Value != now) crossings++;
                    above = now;
                }
            }
            return crossings;
        }

        [Test] public void RD12_影のパスは描画モードと半透明の影のキーワードを持ちインスペクターで影の種類を切り替える()
        {
            Debug.Log($"Rendering12 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R12.Rendering12Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string keyword in new[] { "_RENDERING_CUTOUT", "_RENDERING_FADE", "_RENDERING_TRANSPARENT", "_SEMITRANSPARENT_SHADOWS" })
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R12Editor.MyLightingShaderGUI).FullName));

            // Bayer 行列は 0〜15 を1回ずつ使い、α = k / 16 なら 16 画素のうちちょうど k 画素が残ります。
            var used = new HashSet<int>(R12.SemitransparentShadowKeywords.Bayer4x4);
            Assert.That(used, Has.Count.EqualTo(16));
            for (int k = 0; k <= 16; k++)
            {
                int kept = 0;
                for (int y = 0; y < 4; y++)
                {
                    for (int x = 0; x < 4; x++)
                    {
                        if (k / 16f - R12.SemitransparentShadowKeywords.DitherThreshold(x, y) >= 0f) kept++;
                    }
                }
                Assert.That(kept, Is.EqualTo(k), $"α {k}/16");
            }
            Assert.That(R12.SemitransparentShadowKeywords.DitherThreshold(4, 5), Is.EqualTo(R12.SemitransparentShadowKeywords.DitherThreshold(0, 1)),
                "4 画素ごとに同じ並び");

            Material material = NewMaterial(R12.RenderingMode.Fade);
            // 新しいマテリアルはキーワードがオフなので、切り抜きの影です。
            Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(material), Is.EqualTo(R12.ShadowMode.Cutout));
            foreach (var (mode, keyword, pass) in new[]
            {
                (R12.ShadowMode.Semitransparent, true, true),
                (R12.ShadowMode.Cutout, false, true),
                (R12.ShadowMode.Off, false, false),
            })
            {
                R12.SemitransparentShadowKeywords.SetShadowMode(material, mode);
                Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(material), Is.EqualTo(mode));
                Assert.That(material.IsKeywordEnabled("_SEMITRANSPARENT_SHADOWS"), Is.EqualTo(keyword), $"{mode} のキーワード");
                Assert.That(material.GetShaderPassEnabled("ShadowCaster"), Is.EqualTo(pass), $"{mode} の影を落とすパス");
            }

            // インスペクターが読み込み直しても、影なしのまま（Fade の描画モードは変わらない）です。
            var gui = new R12Editor.MyLightingShaderGUI();
            gui.ValidateMaterial(material);
            Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(material), Is.EqualTo(R12.ShadowMode.Off));
            Assert.That(material.renderQueue, Is.EqualTo(3000));
            // Opaque に戻すと、影を落とすパスはまた動きます（Opaque と Cutout はいつも影を落とします）。
            R12.SemitransparentShadowKeywords.SetRenderingMode(material, R12.RenderingMode.Opaque);
            Assert.That(material.GetShaderPassEnabled("ShadowCaster"), Is.True);

            var editor = (MaterialEditor)UnityEditor.Editor.CreateEditor(material);
            try
            {
                Assert.That(editor.customShaderGUI, Is.InstanceOf<R12Editor.MyLightingShaderGUI>());
            }
            finally
            {
                Object.DestroyImmediate(editor);
            }
        }

        [UnityTest] public IEnumerator RD12_半透明の影はαに比例して光をさえぎる画素の割合が変わる()
        {
            Material caster = NewMaterial(R12.RenderingMode.Fade);
            R12.SemitransparentShadowKeywords.SetShadowMode(caster, R12.ShadowMode.Semitransparent);
            Camera camera = ShadowStage(caster, NewMaterial(R12.RenderingMode.Opaque), out _);

            var lines = new List<string>();
            foreach (R12.RenderingMode mode in new[] { R12.RenderingMode.Fade, R12.RenderingMode.Transparent })
            {
                R12.SemitransparentShadowKeywords.SetRenderingMode(caster, mode);
                foreach (float alpha in new[] { 0f, 0.25f, 0.5f, 0.75f, 1f })
                {
                    caster.SetColor("_Tint", new Color(1f, 1f, 1f, alpha));
                    yield return Frames();
                    float darkness = DarknessUnder(Read(camera));
                    lines.Add($"{mode} α {alpha}: 影の濃さ {darkness:F3}");
                    Assert.That(darkness, Is.EqualTo(alpha).Within(0.06f), $"{mode} α {alpha} の影の濃さ");
                }
            }
            TestContext.WriteLine(string.Join("\n", lines));
        }

        [UnityTest] public IEnumerator RD12_Fadeの影は切り抜きか半透明か影なしを選べる()
        {
            // 左半分 α 0.3、右半分 α 0.8 の板です。
            Material caster = NewMaterial(R12.RenderingMode.Fade);
            caster.SetTexture("_MainTex", Halves(new Color(1f, 1f, 1f, 0.3f), new Color(1f, 1f, 1f, 0.8f)));
            Camera camera = ShadowStage(caster, NewMaterial(R12.RenderingMode.Opaque), out _);

            var lines = new List<string>();
            foreach (var (shadows, cutoff, left, right) in new[]
            {
                (R12.ShadowMode.Cutout, 0.5f, 0f, 1f),
                (R12.ShadowMode.Cutout, 0.2f, 1f, 1f),
                (R12.ShadowMode.Semitransparent, 0.5f, 0.3f, 0.8f),
                (R12.ShadowMode.Off, 0.5f, 0f, 0f),
            })
            {
                R12.SemitransparentShadowKeywords.SetShadowMode(caster, shadows);
                caster.SetFloat("_Cutoff", cutoff);
                yield return Frames();
                Texture2D image = Read(camera);
                float leftDarkness = DarknessUnderLeft(image), rightDarkness = DarknessUnderRight(image);
                lines.Add($"{shadows}（閾値 {cutoff}）: 左（α 0.3）{leftDarkness:F3}、右（α 0.8）{rightDarkness:F3}");
                Assert.That(leftDarkness, Is.EqualTo(left).Within(0.06f), $"{shadows} 閾値 {cutoff} の左");
                Assert.That(rightDarkness, Is.EqualTo(right).Within(0.06f), $"{shadows} 閾値 {cutoff} の右");
            }
            TestContext.WriteLine(string.Join("\n", lines));
        }

        [UnityTest] public IEnumerator RD12_ディザの点は影の画像の画素に貼り付き解像度を下げると粗くなる()
        {
            // 床の 1 × 1 の範囲を、画面いっぱいに大きく写します。α 0.5 の板の影は、市松模様の点になります。
            Material caster = NewMaterial(R12.RenderingMode.Fade);
            R12.SemitransparentShadowKeywords.SetShadowMode(caster, R12.ShadowMode.Semitransparent);
            caster.SetColor("_Tint", new Color(1f, 1f, 1f, 0.5f));
            Camera camera = ShadowStage(caster, NewMaterial(R12.RenderingMode.Opaque), out _, 0.5f, 8f);

            var crossings = new Dictionary<int, int>();
            var averages = new Dictionary<int, float>();
            foreach (int resolution in new[] { 2048, 512 })
            {
                SetShadowResolution(resolution);
                yield return Frames();
                Texture2D image = Read(camera);
                crossings[resolution] = Crossings(image, 0.1f, 0.9f, 0.1f, 0.9f);
                averages[resolution] = Average(image, 0.1f, 0.1f, 0.9f, 0.9f);
            }
            RestoreShadowResolution();
            float ratio = crossings[2048] / (float)Mathf.Max(1, crossings[512]);
            TestContext.WriteLine($"明暗の切り替わり 2048: {crossings[2048]} 回、512: {crossings[512]} 回（{ratio:F2} 倍）。" +
                $"平均の明るさ 2048: {averages[2048]:F3}、512: {averages[512]:F3}");
            Assert.That(crossings[512], Is.GreaterThan(20), "512 でも点の模様がある");
            Assert.That(ratio, Is.GreaterThan(2.5f), "影の画像の解像度を 1/4 にすると、点は大きく（切り替わりは少なく）なる");
            Assert.That(averages[512], Is.EqualTo(averages[2048]).Within(0.06f), "点の大きさが変わっても、影の濃さはほぼ同じ");
            Assert.That(averages[2048], Is.EqualTo(0.5f).Within(0.08f), "α 0.5 なら半分の画素に光が届く");
        }

        [UnityTest] public IEnumerator RD12_URPでは透明なマテリアルも影を受ける()
        {
            // 影を受ける床を Fade（α 1）にします。影を落とすのは不透明な板です。
            Material floor = NewMaterial(R12.RenderingMode.Fade);
            Material caster = NewMaterial(R12.RenderingMode.Opaque);
            Camera camera = ShadowStage(caster, floor, out _);
            yield return Frames();
            Texture2D image = Read(camera);
            float darkness = DarknessUnder(image);
            float lit = Average(image, 0.03f, 0.2f, 0.12f, 0.8f);
            TestContext.WriteLine($"Fade の床: 日なた {lit:F3}、板の真下の影の濃さ {darkness:F3}");
            Assert.That(lit, Is.GreaterThan(0.5f));
            Assert.That(darkness, Is.GreaterThan(0.95f), "Fade の床にも影が落ちる");

            // 影を受けない設定（_RECEIVE_SHADOWS_OFF）では、影は消えます。
            floor.SetFloat("_ReceiveShadowsOff", 1f);
            floor.EnableKeyword("_RECEIVE_SHADOWS_OFF");
            yield return Frames();
            Assert.That(DarknessUnder(Read(camera)), Is.LessThan(0.02f));
        }

        [UnityTest] public IEnumerator RD12_シーンは板と球の影の種類を反映し作った物だけを破棄する()
        {
            var scene = R12.Rendering12Scene.Create(R12.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空、α の段階、市松模様の3枚の画像と、床・3枚の板・球の5つのマテリアルです。
            Assert.That(owned, Has.Count.EqualTo(8));
            Assert.That(scene.Materials, Has.Count.EqualTo(5));
            Assert.That(scene.Panels.Count, Is.EqualTo(3));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            var expected = new[] { R12.ShadowMode.Cutout, R12.ShadowMode.Semitransparent, R12.ShadowMode.Off };
            for (int i = 0; i < 3; i++)
            {
                Material material = scene.Panels[i].sharedMaterial;
                Assert.That(R12.SemitransparentShadowKeywords.GetRenderingMode(material), Is.EqualTo(R12.RenderingMode.Fade));
                Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(material), Is.EqualTo(expected[i]));
                Assert.That(material.GetTexture("_MainTex"), Is.SameAs(scene.GradientTexture));
            }
            Material glass = scene.SphereRenderer.sharedMaterial;
            Assert.That(R12.SemitransparentShadowKeywords.GetRenderingMode(glass), Is.EqualTo(R12.RenderingMode.Transparent));
            Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(glass), Is.EqualTo(R12.ShadowMode.Semitransparent));
            Assert.That(glass.GetColor("_Tint").a, Is.EqualTo(0.35f).Within(1e-5f));
            Assert.That(R12.Rendering12Scene.GradientAlpha(0, 128), Is.EqualTo(0f));
            Assert.That(R12.Rendering12Scene.GradientAlpha(127, 128), Is.EqualTo(1f));

            scene.panelMode = R12.RenderingMode.Transparent;
            scene.leftPanelShadows = R12.ShadowMode.Off;
            scene.rightPanelShadows = R12.ShadowMode.Semitransparent;
            scene.panelAlpha = 0.5f;
            scene.ApplySettings();
            Assert.That(R12.SemitransparentShadowKeywords.GetRenderingMode(scene.Panels[0].sharedMaterial), Is.EqualTo(R12.RenderingMode.Transparent));
            Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(scene.Panels[0].sharedMaterial), Is.EqualTo(R12.ShadowMode.Off));
            Assert.That(R12.SemitransparentShadowKeywords.GetShadowMode(scene.Panels[2].sharedMaterial), Is.EqualTo(R12.ShadowMode.Semitransparent));
            Assert.That(scene.Panels[1].sharedMaterial.GetColor("_Tint").a, Is.EqualTo(0.5f).Within(1e-5f));
            // Opaque を選んでも、板は Fade のままにします（この場面は透明な板の影を見るためです）。
            scene.panelMode = R12.RenderingMode.Opaque;
            scene.ApplySettings();
            Assert.That(R12.SemitransparentShadowKeywords.GetRenderingMode(scene.Panels[0].sharedMaterial), Is.EqualTo(R12.RenderingMode.Fade));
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
