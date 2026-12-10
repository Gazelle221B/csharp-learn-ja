using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R10 = CSharpLearn.Rendering.MoreComplexity;
using R10Editor = CSharpLearn.Rendering.MoreComplexity.Editor;

namespace UnityVerify
{
    public sealed class Rendering10Tests
    {
        const int Size = 256;

        static readonly string[] TextureKeywords =
        {
            "_NORMAL_MAP", "_METALLIC_MAP", "_OCCLUSION_MAP", "_EMISSION_MAP", "_DETAIL_MASK", "_DETAIL_ALBEDO_MAP", "_DETAIL_NORMAL_MAP",
        };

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
            RenderSettings.ambientMode = AmbientMode.Flat;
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

        // 16 × 16 の画像です。左半分と右半分で色を変えられます。Point で読むので、境目はぼけません。
        Texture2D Pattern(bool linear, System.Func<int, int, Color> color)
        {
            var texture = Track(new Texture2D(16, 16, TextureFormat.RGBA32, false, linear)
            {
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Repeat,
            });
            var pixels = new Color[256];
            for (int y = 0; y < 16; y++)
            {
                for (int x = 0; x < 16; x++) pixels[y * 16 + x] = color(x, y);
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        Texture2D Halves(Color left, Color right, bool linear) => Pattern(linear, (x, y) => x < 8 ? left : right);

        static Color EncodeNormal(Vector3 normal) => R10.Rendering10Scene.EncodeNormal(normal.normalized);

        Material NewMaterial(R10.ReflectionMode mode, float metallic, float smoothness)
        {
            var host = Track(new GameObject("Rendering 10 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R10.Rendering10Scene>();
            helper.reflectionMode = mode;
            Material material = helper.CreateMaterial(Color.white, metallic, smoothness);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけ");
            return material;
        }

        Renderer NewQuad(Material material)
        {
            var shape = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return renderer;
        }

        // −Z 側から +Z を向いて見る正射影カメラです。大きさ 1 の板がちょうど画面に収まります。
        Camera NewCamera()
        {
            var camera = Track(new GameObject("Rendering 10 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(new Vector3(0f, 0f, -4f), Quaternion.identity);
            camera.orthographic = true;
            camera.orthographicSize = 0.5f;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 20f;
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

        Light NewLight(Vector3 euler)
        {
            var light = Track(new GameObject("Rendering 10 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(euler);
            light.intensity = 1f;
            light.color = Color.white;
            light.shadows = LightShadows.None;
            RenderSettings.sun = light;
            return light;
        }

        void SkyProbe(Color color)
        {
            var probe = Track(new GameObject("Rendering 10 sky probe")).AddComponent<ReflectionProbe>();
            probe.transform.position = Vector3.zero;
            probe.size = Vector3.one * 20f;
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = Track(Uniform(color));
            probe.boxProjection = false;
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

        static Color At(Texture2D image, float u, float v) => Shaded(image.GetPixel(Pixel(u), Pixel(v)));

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        // 範囲の中の明るさのばらつき（標準偏差）です。模様があるほど大きくなります。
        static float Spread(Texture2D image, float u0, float v0, float u1, float v1)
        {
            var values = new List<float>();
            for (int y = Pixel(v0); y <= Pixel(v1); y++)
            {
                for (int x = Pixel(u0); x <= Pixel(u1); x++) values.Add(Luma(Shaded(image.GetPixel(x, y))));
            }
            float mean = 0f;
            foreach (float value in values) mean += value;
            mean /= values.Count;
            float variance = 0f;
            foreach (float value in values) variance += (value - mean) * (value - mean);
            return Mathf.Sqrt(variance / values.Count);
        }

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

        // 左半分（遮蔽の画像が暗い側）の明るさ ÷ 右半分の明るさです。
        static float LeftOverRight(Texture2D image) =>
            Average(image, 0.1f, 0.3f, 0.4f, 0.7f) / Mathf.Max(1e-4f, Average(image, 0.6f, 0.3f, 0.9f, 0.7f));

        [Test] public void RD10_シェーダーは画像ごとのキーワードと遮蔽と細部マスクを持つ()
        {
            Debug.Log($"Rendering10 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R10.Rendering10Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[]
            {
                "_MainTex", "_NormalMap", "_MetallicMap", "_OcclusionMap", "_OcclusionStrength", "_EmissionMap", "_EmissionColor",
                "_DetailMask", "_DetailTex", "_DetailNormalMap", "_Reflections",
            })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            Assert.That(shader.GetPropertyRangeLimits(shader.FindPropertyIndex("_OcclusionStrength")), Is.EqualTo(new Vector2(0f, 1f)));
            foreach (string keyword in TextureKeywords)
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            Assert.That(HasKeyword(shader, "_SMOOTHNESS_ALBEDO"), Is.True);
            Assert.That(HasKeyword(shader, "_SMOOTHNESS_METALLIC"), Is.True);
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R10Editor.MyLightingShaderGUI).FullName));

            // 新しいマテリアルは画像がないので、画像のキーワードは全部オフです。
            Material plain = NewMaterial(R10.ReflectionMode.URP, 0f, 0.5f);
            foreach (string keyword in TextureKeywords) Assert.That(plain.IsKeywordEnabled(keyword), Is.False, keyword);
            Assert.That(plain.passCount, Is.EqualTo(2));

            // 2つのマテリアルを同時に編集した場面です。片方だけに法線マップと遮蔽の画像があり、
            // 1つ目の画像で全部を決めていたせいで、もう片方にもキーワードがオンになってしまっています。
            Material withMaps = NewMaterial(R10.ReflectionMode.URP, 0f, 0.5f);
            withMaps.SetTexture("_NormalMap", Texture2D.normalTexture);
            withMaps.SetTexture("_OcclusionMap", Texture2D.whiteTexture);
            foreach (string keyword in TextureKeywords) plain.EnableKeyword(keyword);
            var gui = new R10Editor.MyLightingShaderGUI();
            // ValidateMaterial は、マテリアルごとに自分の画像を見てキーワードを決め直します。
            gui.ValidateMaterial(withMaps);
            gui.ValidateMaterial(plain);
            Assert.That(withMaps.IsKeywordEnabled("_NORMAL_MAP"), Is.True);
            Assert.That(withMaps.IsKeywordEnabled("_OCCLUSION_MAP"), Is.True);
            Assert.That(withMaps.IsKeywordEnabled("_DETAIL_MASK"), Is.False);
            foreach (string keyword in TextureKeywords) Assert.That(plain.IsKeywordEnabled(keyword), Is.False, $"画像のないマテリアルの {keyword}");

            var editor = (MaterialEditor)UnityEditor.Editor.CreateEditor(new Object[] { withMaps, plain });
            try
            {
                Assert.That(editor.customShaderGUI, Is.InstanceOf<R10Editor.MyLightingShaderGUI>());
                Assert.That(editor.targets, Has.Length.EqualTo(2), "インスペクターは2つのマテリアルを同時に扱う");
            }
            finally
            {
                Object.DestroyImmediate(editor);
            }

            Assert.That(R10.MoreComplexityKeywords.KeywordFor("_DetailTex"), Is.EqualTo("_DETAIL_ALBEDO_MAP"));
            Assert.Throws<System.ArgumentException>(() => R10.MoreComplexityKeywords.KeywordFor("_Tint"));
        }

        [UnityTest] public IEnumerator RD10_遮蔽は環境光と映り込みだけを暗くし直接の光は変えない()
        {
            // 左半分は G = 0.25（くぼみの奥）、右半分は G = 1（暗くしない）の遮蔽の画像です。
            Texture2D occlusion = Halves(new Color(1f, 0.25f, 1f, 1f), Color.white, true);
            Material material = NewMaterial(R10.ReflectionMode.Off, 0f, 0f);
            R10.MoreComplexityKeywords.SetTexture(material, "_OcclusionMap", occlusion);
            NewQuad(material);
            Camera camera = NewCamera();

            // 1. 環境光だけ（光源なし、映り込みなし）。左は lerp(1, 0.25, 強さ) 倍の明るさです。
            Ambient(new Color(0.5f, 0.5f, 0.5f));
            var ratios = new Dictionary<float, float>();
            foreach (float strength in new[] { 1f, 0.5f, 0f })
            {
                material.SetFloat("_OcclusionStrength", strength);
                yield return Frames();
                ratios[strength] = LeftOverRight(Read(camera));
            }
            TestContext.WriteLine($"環境光だけ: 左 ÷ 右 = 強さ 1: {ratios[1f]:F3}、0.5: {ratios[0.5f]:F3}、0: {ratios[0f]:F3}");
            Assert.That(ratios[1f], Is.EqualTo(0.25f).Within(0.04f));
            Assert.That(ratios[0.5f], Is.EqualTo(0.625f).Within(0.04f));
            Assert.That(ratios[0f], Is.EqualTo(1f).Within(0.03f));

            // 2. 映り込みだけ（なめらかな金属に空の色）。映り込みも同じ割合で暗くなります。
            Ambient(Color.black);
            SkyProbe(new Color(0.6f, 0.6f, 0.6f));
            material.SetFloat("_OcclusionStrength", 1f);
            material.SetFloat("_Metallic", 1f);
            material.SetFloat("_Smoothness", 1f);
            R10.Rendering10Scene.SetReflectionMode(material, R10.ReflectionMode.URP);
            yield return Frames();
            float reflection = LeftOverRight(Read(camera));
            TestContext.WriteLine($"映り込みだけ: 左 ÷ 右 = {reflection:F3}");
            Assert.That(reflection, Is.EqualTo(0.25f).Within(0.04f));

            // 3. 直接の光だけ（映り込みなし、環境光なし）。遮蔽の画像があっても、左右は同じ明るさです。
            R10.Rendering10Scene.SetReflectionMode(material, R10.ReflectionMode.Off);
            material.SetFloat("_Metallic", 0f);
            material.SetFloat("_Smoothness", 0f);
            NewLight(new Vector3(25f, 15f, 0f));
            yield return Frames();
            Texture2D direct = Read(camera);
            float directRatio = LeftOverRight(direct);
            TestContext.WriteLine($"直接の光だけ: 左 ÷ 右 = {directRatio:F3}（右の明るさ {Average(direct, 0.6f, 0.3f, 0.9f, 0.7f):F3}）");
            Assert.That(Average(direct, 0.6f, 0.3f, 0.9f, 0.7f), Is.GreaterThan(0.3f), "光が当たって明るい");
            Assert.That(directRatio, Is.EqualTo(1f).Within(0.02f), "直接の光には遮蔽を掛けない");
        }

        [UnityTest] public IEnumerator RD10_細部マスクの黒い所では細部の色と細部の法線が消える()
        {
            NewLight(new Vector3(20f, 20f, 0f));
            Ambient(new Color(0.2f, 0.2f, 0.2f));
            Material material = NewMaterial(R10.ReflectionMode.Off, 0f, 0.3f);
            material.SetTexture("_MainTex", Halves(new Color(0.6f, 0.6f, 0.6f), new Color(0.6f, 0.6f, 0.6f), false));
            // 細部の色：2 画素ごとの濃い灰色と薄い灰色の市松模様です。
            Texture2D detail = Pattern(false, (x, y) => ((x / 2 + y / 2) % 2 == 0) ? new Color(0.25f, 0.25f, 0.25f) : new Color(0.75f, 0.75f, 0.75f));
            // 細部マスク：左半分は A = 0（細部なし）、右半分は A = 1（細部あり）です。
            Texture2D mask = Halves(new Color(0f, 0f, 0f, 0f), Color.white, true);
            NewQuad(material);
            Camera camera = NewCamera();

            R10.MoreComplexityKeywords.SetTexture(material, "_DetailTex", detail);
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailMask", mask);
            yield return Frames();
            Texture2D image = Read(camera);
            float maskedAlbedo = Spread(image, 0.05f, 0.1f, 0.45f, 0.9f);
            float detailedAlbedo = Spread(image, 0.55f, 0.1f, 0.95f, 0.9f);
            TestContext.WriteLine($"細部の色: 模様のばらつき 左（マスク 0）{maskedAlbedo:F3} 右（マスク 1）{detailedAlbedo:F3}");
            Assert.That(maskedAlbedo, Is.LessThan(0.005f), "マスクが 0 の所には細部の色がない");
            Assert.That(detailedAlbedo, Is.GreaterThan(0.05f), "マスクが 1 の所には模様が出る");

            // マスクを外すと、両方に模様が出ます。
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailMask", null);
            Assert.That(material.IsKeywordEnabled("_DETAIL_MASK"), Is.False);
            yield return Frames();
            image = Read(camera);
            Assert.That(Spread(image, 0.05f, 0.1f, 0.45f, 0.9f), Is.GreaterThan(0.05f), "マスクがなければ左にも模様");

            // 細部の色を外し、細部の法線だけにします。縦の筋が交互に左右へ傾いた法線です。
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailTex", null);
            Texture2D bumps = Pattern(true, (x, y) => EncodeNormal(new Vector3((x / 2) % 2 == 0 ? 0.6f : -0.6f, 0f, 0.8f)));
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailNormalMap", bumps);
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailMask", mask);
            yield return Frames();
            image = Read(camera);
            float maskedNormal = Spread(image, 0.05f, 0.1f, 0.45f, 0.9f);
            float detailedNormal = Spread(image, 0.55f, 0.1f, 0.95f, 0.9f);
            TestContext.WriteLine($"細部の法線: 陰のばらつき 左（マスク 0）{maskedNormal:F3} 右（マスク 1）{detailedNormal:F3}");
            Assert.That(maskedNormal, Is.LessThan(0.005f), "マスクが 0 の所では法線が平らに戻る");
            Assert.That(detailedNormal, Is.GreaterThan(0.03f), "マスクが 1 の所では筋の陰が出る");
        }

        [UnityTest] public IEnumerator RD10_キーワードがオフなら画像を入れても読まずまとめた画像は役目ごとにチャンネルを読む()
        {
            NewLight(Vector3.zero);
            Material material = NewMaterial(R10.ReflectionMode.Off, 0f, 0f);
            NewQuad(material);
            Camera camera = NewCamera();
            yield return Frames();
            float flat = Average(Read(camera), 0.2f, 0.2f, 0.8f, 0.8f);

            // 全体が 50° 傾いた法線マップです。キーワードがオンなら、光に対して斜めになって暗くなります。
            Texture2D tilted = Pattern(true, (x, y) => EncodeNormal(new Vector3(Mathf.Sin(50f * Mathf.Deg2Rad), 0f, Mathf.Cos(50f * Mathf.Deg2Rad))));
            R10.MoreComplexityKeywords.SetTexture(material, "_NormalMap", tilted);
            Assert.That(material.IsKeywordEnabled("_NORMAL_MAP"), Is.True);
            yield return Frames();
            float bent = Average(Read(camera), 0.2f, 0.2f, 0.8f, 0.8f);
            // 画像は入れたまま、キーワードだけを切ると、画像を読まない形で描かれます。
            R10.MoreComplexityKeywords.SetKeyword(material, "_NORMAL_MAP", false);
            yield return Frames();
            float keywordOff = Average(Read(camera), 0.2f, 0.2f, 0.8f, 0.8f);
            TestContext.WriteLine($"法線マップ: なし {flat:F3}、あり {bent:F3}、画像はあるがキーワードがオフ {keywordOff:F3}");
            Assert.That(bent, Is.LessThan(flat - 0.1f), "傾いた法線では光が斜めに当たる");
            Assert.That(keywordOff, Is.EqualTo(flat).Within(0.01f), "キーワードがオフなら画像を読まない");
            Assert.That(material.GetTexture("_NormalMap"), Is.SameAs(tilted));

            // まとめた画像（R 金属度・G 遮蔽・A なめらかさ）を金属度と遮蔽の両方の欄に入れます。
            // R = 0 で金属ではなく、G = 0.5 なので、環境光は半分になります。
            Object.DestroyImmediate(RenderSettings.sun.gameObject);
            Ambient(new Color(0.5f, 0.5f, 0.5f));
            Texture2D merged = Halves(new Color(0f, 0.5f, 0f, 0.2f), new Color(0f, 1f, 0f, 0.2f), true);
            R10.MoreComplexityKeywords.SetTexture(material, "_NormalMap", null);
            R10.MoreComplexityKeywords.SetTexture(material, "_MetallicMap", merged);
            R10.MoreComplexityKeywords.SetTexture(material, "_OcclusionMap", merged);
            R10.MoreComplexityKeywords.SetSmoothnessSource(material, R10.SmoothnessSource.Metallic);
            yield return Frames();
            float ratio = LeftOverRight(Read(camera));
            TestContext.WriteLine($"まとめた画像: 左（G = 0.5）÷ 右（G = 1）= {ratio:F3}");
            Assert.That(ratio, Is.EqualTo(0.5f).Within(0.04f));
            Assert.That(material.GetTexture("_MetallicMap"), Is.SameAs(material.GetTexture("_OcclusionMap")));
        }

        [UnityTest] public IEnumerator RD10_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R10.Rendering10Scene.Create(R10.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空、タイルの色・法線・まとめた画像、細部の色・法線・マスク、2つのマテリアル（床と、箱と球）。
            Assert.That(owned, Has.Count.EqualTo(9));
            Assert.That(scene.Materials, Has.Count.EqualTo(2));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(scene.BoxRenderer.sharedMaterial, Is.SameAs(scene.SphereRenderer.sharedMaterial));
            foreach (Material material in scene.Materials)
            {
                foreach (string keyword in new[] { "_NORMAL_MAP", "_METALLIC_MAP", "_OCCLUSION_MAP", "_DETAIL_MASK", "_DETAIL_ALBEDO_MAP", "_DETAIL_NORMAL_MAP", "_SMOOTHNESS_METALLIC", "_REFLECTIONS_URP" })
                    Assert.That(material.IsKeywordEnabled(keyword), Is.True, keyword);
                Assert.That(material.IsKeywordEnabled("_EMISSION_MAP"), Is.False);
                Assert.That(material.GetTexture("_OcclusionMap"), Is.SameAs(scene.TileMask), "遮蔽にも、まとめた画像を使う");
                Assert.That(material.GetTexture("_MetallicMap"), Is.SameAs(scene.TileMask));
            }
            // 目地の奥は暗く、タイルの真ん中は暗くしません。鋲だけが金属です。
            Assert.That(R10.Rendering10Scene.TileOcclusion(0, 16), Is.LessThan(0.3f));
            Assert.That(R10.Rendering10Scene.TileOcclusion(10, 10), Is.EqualTo(1f).Within(1e-4f));
            Color stud = scene.TileMask.GetPixel(16, 16);
            Color face = scene.TileMask.GetPixel(8, 22);
            Assert.That(stud.r, Is.EqualTo(1f).Within(0.01f));
            Assert.That(face.r, Is.EqualTo(0f).Within(0.01f));
            Assert.That(face.a, Is.EqualTo(0.55f).Within(0.02f));
            Assert.That(scene.DetailMask.GetPixel(5, 5).a, Is.EqualTo(1f).Within(0.01f));
            Assert.That(scene.DetailMask.GetPixel(37, 5).a, Is.EqualTo(0f).Within(0.01f));

            scene.useOcclusionMap = false;
            scene.useDetailMask = false;
            scene.useNormalMap = false;
            scene.occlusionStrength = 0.3f;
            scene.ApplySettings();
            foreach (Material material in scene.Materials)
            {
                Assert.That(material.IsKeywordEnabled("_OCCLUSION_MAP"), Is.False);
                Assert.That(material.IsKeywordEnabled("_DETAIL_MASK"), Is.False);
                Assert.That(material.IsKeywordEnabled("_NORMAL_MAP"), Is.False);
                Assert.That(material.IsKeywordEnabled("_DETAIL_ALBEDO_MAP"), Is.True);
                Assert.That(material.GetFloat("_OcclusionStrength"), Is.EqualTo(0.3f).Within(1e-5f));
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
