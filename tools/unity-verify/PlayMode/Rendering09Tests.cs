using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R09 = CSharpLearn.Rendering.ComplexMaterials;
using R09Editor = CSharpLearn.Rendering.ComplexMaterials.Editor;

namespace UnityVerify
{
    public sealed class Rendering09Tests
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
            // 光源も環境光も置かず、テストごとに必要な光だけを足します。
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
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

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        // 画面の色を、シェーダーが返した値に戻します（Linear では画面の画像が sRGB で保存されるため）。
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

        // 左半分と右半分で色の違う 16 × 16 の画像です。Point で読むので、境目はぼけません。
        Texture2D Halves(Color left, Color right, bool linear)
        {
            var texture = Track(new Texture2D(16, 16, TextureFormat.RGBA32, false, linear)
            {
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Clamp,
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

        Texture2D Solid(Color color, bool linear) => Halves(color, color, linear);

        // 非アクティブのまま付けた部品では、Awake も OnDestroy も走りません。部品が作った物はテストで片付けます。
        Material NewMaterial(R09.ReflectionMode mode, float metallic, float smoothness)
        {
            var host = Track(new GameObject("Rendering 09 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R09.Rendering09Scene>();
            helper.reflectionMode = mode;
            Material material = helper.CreateMaterial(Color.white, metallic, smoothness);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(3), "平らな法線マップと灰色の細部とマテリアル");
            return material;
        }

        Renderer NewShape(PrimitiveType type, Vector3 position, Material material)
        {
            var shape = Track(GameObject.CreatePrimitive(type));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.position = position;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return renderer;
        }

        // −Z 側から +Z を向いて見る正射影カメラです。大きさ 1 の板や球がちょうど画面に収まります。
        Camera NewCamera()
        {
            var camera = Track(new GameObject("Rendering 09 camera")).AddComponent<Camera>();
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

        // カメラの後ろから +Z へ進む平行光です。球の真ん中に鏡面の光（ハイライト）が出ます。
        Light NewLight()
        {
            var light = Track(new GameObject("Rendering 09 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.identity;
            light.intensity = 1f;
            light.color = Color.white;
            light.shadows = LightShadows.None;
            RenderSettings.sun = light;
            return light;
        }

        // 球のまわりを大きく囲む、画像を指定したプローブです（第8回のテストと同じ）。
        void SkyProbe(Color color)
        {
            var probe = Track(new GameObject("Rendering 09 sky probe")).AddComponent<ReflectionProbe>();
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

        // 範囲の中でいちばん明るい画素の明るさです。
        static float Peak(Texture2D image, float u0, float v0, float u1, float v1)
        {
            float peak = 0f;
            for (int y = Pixel(v0); y <= Pixel(v1); y++)
            {
                for (int x = Pixel(u0); x <= Pixel(u1); x++) peak = Mathf.Max(peak, Luma(Shaded(image.GetPixel(x, y))));
            }
            return peak;
        }

        [Test] public void RD09_複雑な材質のシェーダーは画像のキーワードと自作のインスペクターを持つ()
        {
            Debug.Log($"Rendering09 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R09.Rendering09Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[]
            {
                "_Tint", "_MainTex", "_NormalMap", "_MetallicMap", "_Metallic", "_Smoothness", "_EmissionMap", "_EmissionColor",
                "_DetailTex", "_DetailNormalMap", "_Reflections",
            })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            // [HDR] を付けた色は、色を選ぶ窓で 1 より明るい色を選べます。
            int emission = shader.FindPropertyIndex("_EmissionColor");
            Assert.That(shader.GetPropertyFlags(emission) & ShaderPropertyFlags.HDR, Is.EqualTo(ShaderPropertyFlags.HDR));
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[]
            {
                "_METALLIC_MAP", "_SMOOTHNESS_ALBEDO", "_SMOOTHNESS_METALLIC", "_EMISSION_MAP",
                "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF", "_RECEIVE_SHADOWS_OFF",
            })
            {
                Assert.That(keywords, Does.Contain(keyword));
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            }
            Assert.That(HasKeyword(shader, "_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A"), Is.False, "URP の Lit の名前は使わない");

            // シェーダーの CustomEditor が、Editor 用のアセンブリの ShaderGUI を指します。
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R09Editor.MyLightingShaderGUI).FullName));
            var material = Track(new Material(shader));
            var editor = (MaterialEditor)UnityEditor.Editor.CreateEditor(material);
            try
            {
                Assert.That(editor.customShaderGUI, Is.InstanceOf<R09Editor.MyLightingShaderGUI>());
            }
            finally
            {
                Object.DestroyImmediate(editor);
            }

            // 新しいマテリアルは画像のキーワードが全部オフで、なめらかさはスライダーの値だけです。
            Assert.That(material.IsKeywordEnabled("_METALLIC_MAP"), Is.False);
            Assert.That(material.IsKeywordEnabled("_EMISSION_MAP"), Is.False);
            Assert.That(R09.ComplexMaterialKeywords.GetSmoothnessSource(material), Is.EqualTo(R09.SmoothnessSource.Uniform));
            // 読み元の切り替えでは、2つのキーワードのうち多くても1つだけがオンです。
            foreach (R09.SmoothnessSource source in new[] { R09.SmoothnessSource.Albedo, R09.SmoothnessSource.Metallic, R09.SmoothnessSource.Uniform })
            {
                R09.ComplexMaterialKeywords.SetSmoothnessSource(material, source);
                Assert.That(R09.ComplexMaterialKeywords.GetSmoothnessSource(material), Is.EqualTo(source));
                Assert.That(material.IsKeywordEnabled("_SMOOTHNESS_ALBEDO"), Is.EqualTo(source == R09.SmoothnessSource.Albedo));
                Assert.That(material.IsKeywordEnabled("_SMOOTHNESS_METALLIC"), Is.EqualTo(source == R09.SmoothnessSource.Metallic));
            }
            // 画像を入れるとキーワードがオンになり、外すとオフになります。
            R09.Rendering09Scene.SetMetallicMap(material, Texture2D.whiteTexture);
            Assert.That(material.IsKeywordEnabled("_METALLIC_MAP"), Is.True);
            R09.Rendering09Scene.SetMetallicMap(material, null);
            Assert.That(material.IsKeywordEnabled("_METALLIC_MAP"), Is.False);
            Assert.Throws<System.ArgumentException>(() => R09.ComplexMaterialKeywords.SetKeyword(material, "_METALIC_MAP", true),
                "シェーダーにない名前は例外");
        }

        [UnityTest] public IEnumerator RD09_金属度の画像の白い所だけが金属になり空の色を映す()
        {
            var sky = new Color(0.25f, 0.55f, 1f);
            SkyProbe(sky);
            Material material = NewMaterial(R09.ReflectionMode.URP, 0f, 1f);
            // 左半分は R = 1（金属）、右半分は R = 0（金属でない）。A はなめらかさに使わないので 1 にします。
            R09.Rendering09Scene.SetMetallicMap(material, Halves(new Color(1f, 1f, 0f, 1f), new Color(0f, 1f, 0f, 1f), true));
            NewShape(PrimitiveType.Quad, Vector3.zero, material);
            Camera camera = NewCamera();
            yield return Frames();
            Texture2D image = Read(camera);
            Color metal = At(image, 0.25f, 0.5f);
            Color plastic = At(image, 0.75f, 0.5f);
            TestContext.WriteLine($"金属度の画像あり: 左（R = 1）{metal} 右（R = 0）{plastic}");
            // 白い金属は、空の色をそのまま映します。金属でない面は、正面から見ると約 4% しか映しません。
            Assert.That(metal.b, Is.GreaterThan(0.8f), $"左は空の青を映す {metal}");
            Assert.That(metal.r, Is.LessThan(metal.b * 0.5f), $"左の色は空の色 {metal}");
            Assert.That(Luma(plastic), Is.LessThan(0.06f), $"右はほとんど映さない {plastic}");

            // 画像を外すと、スライダーの値が面全体の金属度になります。
            R09.Rendering09Scene.SetMetallicMap(material, null);
            material.SetFloat("_Metallic", 0f);
            yield return Frames();
            image = Read(camera);
            Assert.That(Luma(At(image, 0.25f, 0.5f)), Is.LessThan(0.06f), "Metallic 0 なら左も映さない");
            material.SetFloat("_Metallic", 1f);
            yield return Frames();
            image = Read(camera);
            Color right = At(image, 0.75f, 0.5f);
            Assert.That(right.b, Is.GreaterThan(0.8f), $"Metallic 1 なら右も空を映す {right}");
        }

        [UnityTest] public IEnumerator RD09_なめらかさの読み元を切り替えるとハイライトが変わる()
        {
            NewLight();
            Material material = NewMaterial(R09.ReflectionMode.Off, 0f, 0.9f);
            // Albedo は灰色で A = 0.3、金属度の画像は R = 0（金属でない）で A = 0.6 です。スライダーは 0.9 です。
            material.SetTexture("_MainTex", Solid(new Color(0.5f, 0.5f, 0.5f, 0.3f), false));
            R09.Rendering09Scene.SetMetallicMap(material, Solid(new Color(0f, 1f, 0f, 0.6f), true));
            NewShape(PrimitiveType.Sphere, Vector3.zero, material);
            Camera camera = NewCamera();
            var peaks = new Dictionary<R09.SmoothnessSource, float>();
            foreach (R09.SmoothnessSource source in new[] { R09.SmoothnessSource.Uniform, R09.SmoothnessSource.Metallic, R09.SmoothnessSource.Albedo })
            {
                R09.ComplexMaterialKeywords.SetSmoothnessSource(material, source);
                yield return Frames();
                peaks[source] = Peak(Read(camera), 0.4f, 0.4f, 0.6f, 0.6f);
            }
            TestContext.WriteLine($"ハイライトの明るさ Uniform（0.9）{peaks[R09.SmoothnessSource.Uniform]:F3}、"
                + $"Metallic（0.6 × 0.9）{peaks[R09.SmoothnessSource.Metallic]:F3}、Albedo（0.3 × 0.9）{peaks[R09.SmoothnessSource.Albedo]:F3}");
            // なめらかなほど、光が狭い所に集まってハイライトが明るくなります。
            Assert.That(peaks[R09.SmoothnessSource.Uniform], Is.GreaterThan(0.95f), "なめらかさ 0.9 では真っ白に近い");
            Assert.That(peaks[R09.SmoothnessSource.Metallic], Is.LessThan(peaks[R09.SmoothnessSource.Uniform] - 0.1f));
            Assert.That(peaks[R09.SmoothnessSource.Albedo], Is.LessThan(peaks[R09.SmoothnessSource.Metallic] - 0.1f));

            // Metallic を選んでも、金属度の画像がない（_METALLIC_MAP がオフ）ならスライダーの値だけです。
            R09.ComplexMaterialKeywords.SetSmoothnessSource(material, R09.SmoothnessSource.Metallic);
            R09.Rendering09Scene.SetMetallicMap(material, null);
            yield return Frames();
            float fallback = Peak(Read(camera), 0.4f, 0.4f, 0.6f, 0.6f);
            Assert.That(fallback, Is.EqualTo(peaks[R09.SmoothnessSource.Uniform]).Within(0.02f), "画像がなければ Uniform と同じ");
        }

        [UnityTest] public IEnumerator RD09_発光は光を消しても光って見える()
        {
            // 光も環境光も映り込みもない状態です。
            Material material = NewMaterial(R09.ReflectionMode.Off, 0f, 0.5f);
            NewShape(PrimitiveType.Quad, Vector3.zero, material);
            Camera camera = NewCamera();
            yield return Frames();
            Texture2D image = Read(camera);
            Assert.That(Luma(At(image, 0.5f, 0.5f)), Is.LessThan(0.02f), "光がなければ真っ黒");

            // 画像なしの発光は、面全体が発光の色になります。光の計算の後に足すだけなので、色がそのまま出ます。
            // [HDR] の付いた色は、Linear でも sRGB から直されずに、そのままシェーダーへ渡ります（Linear の実行で確かめた値）。
            var glow = new Color(1f, 0.5f, 0.25f);
            R09.Rendering09Scene.SetEmission(material, null, glow);
            yield return Frames();
            image = Read(camera);
            Color uniform = At(image, 0.5f, 0.5f);
            TestContext.WriteLine($"発光の色だけ: {uniform}");
            Assert.That(uniform.r, Is.EqualTo(glow.r).Within(0.03f));
            Assert.That(uniform.g, Is.EqualTo(glow.g).Within(0.03f));
            Assert.That(uniform.b, Is.EqualTo(glow.b).Within(0.03f));

            // 発光の画像を入れると、画像の白い所（左）だけが光ります。
            R09.Rendering09Scene.SetEmission(material, Halves(Color.white, Color.black, false), glow);
            Assert.That(material.IsKeywordEnabled("_EMISSION_MAP"), Is.True);
            yield return Frames();
            image = Read(camera);
            Color left = At(image, 0.25f, 0.5f);
            Color right = At(image, 0.75f, 0.5f);
            Assert.That(left.r, Is.EqualTo(glow.r).Within(0.03f), $"左は発光の色 {left}");
            Assert.That(Luma(right), Is.LessThan(0.02f), $"右は光らない {right}");

            // HDR の色（1 より大きい値）も出せますが、HDR を使わない画面の画像では 1 で頭打ちになります。
            R09.Rendering09Scene.SetEmission(material, null, new Color(4f, 2f, 0.1f));
            yield return Frames();
            image = Read(camera);
            Color bright = At(image, 0.5f, 0.5f);
            Assert.That(bright.r, Is.GreaterThan(0.98f));
            Assert.That(bright.g, Is.GreaterThan(0.98f), $"2 も 1 で頭打ち {bright}");
            Assert.That(bright.b, Is.EqualTo(0.1f).Within(0.03f));
        }

        [UnityTest] public IEnumerator RD09_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R09.Rendering09Scene.Create(R09.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空、平らな法線、灰色の細部、回路の3枚、溶岩の2枚、3つのマテリアル（床・回路・溶岩）。
            Assert.That(owned, Has.Count.EqualTo(11));
            Assert.That(scene.Materials, Has.Count.EqualTo(3));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(RenderSettings.customReflectionTexture, Is.SameAs(scene.SkyCubemap));
            Material circuit = scene.CircuitRenderer.sharedMaterial;
            Material lava = scene.LavaRenderer.sharedMaterial;
            Material floor = scene.FloorRenderer.sharedMaterial;
            Assert.That(circuit.IsKeywordEnabled("_METALLIC_MAP"), Is.True);
            Assert.That(circuit.IsKeywordEnabled("_SMOOTHNESS_METALLIC"), Is.True);
            Assert.That(circuit.IsKeywordEnabled("_EMISSION_MAP"), Is.True);
            Assert.That(circuit.GetTexture("_MetallicMap"), Is.SameAs(scene.CircuitMetallicMap));
            Assert.That(lava.IsKeywordEnabled("_SMOOTHNESS_ALBEDO"), Is.True);
            Assert.That(lava.IsKeywordEnabled("_METALLIC_MAP"), Is.False);
            Assert.That(lava.GetColor("_EmissionColor").r, Is.GreaterThan(1f), "溶岩の発光は HDR の色");
            Assert.That(floor.IsKeywordEnabled("_METALLIC_MAP") || floor.IsKeywordEnabled("_EMISSION_MAP"), Is.False);
            foreach (Material material in scene.Materials) Assert.That(material.IsKeywordEnabled("_REFLECTIONS_URP"), Is.True);
            // 配線は金属でなめらか、基板は金属でなく少し粗い。
            Assert.That(R09.Rendering09Scene.IsTrace(32, 7), Is.True);
            Assert.That(R09.Rendering09Scene.IsTrace(0, 0), Is.False);
            Color trace = scene.CircuitMetallicMap.GetPixel(32, 7);
            Color board = scene.CircuitMetallicMap.GetPixel(0, 0);
            Assert.That(trace.r, Is.EqualTo(1f).Within(0.01f));
            Assert.That(trace.a, Is.EqualTo(0.9f).Within(0.01f));
            Assert.That(board.r, Is.EqualTo(0f).Within(0.01f));
            Assert.That(board.a, Is.EqualTo(0.35f).Within(0.01f));
            for (int x = 0; x < R09.Rendering09Scene.TextureSize; x += 7)
            {
                float crack = R09.Rendering09Scene.LavaCrack(x, 64, R09.Rendering09Scene.TextureSize);
                Assert.That(crack, Is.InRange(0f, 1f));
            }

            scene.useMetallicMap = false;
            scene.circuitSmoothness = R09.SmoothnessSource.Uniform;
            scene.useEmissionMap = false;
            scene.lightIntensity = 0f;
            scene.reflectionMode = R09.ReflectionMode.Manual;
            scene.ApplySettings();
            Assert.That(circuit.IsKeywordEnabled("_METALLIC_MAP"), Is.False);
            Assert.That(circuit.GetTexture("_MetallicMap"), Is.Null);
            Assert.That(R09.ComplexMaterialKeywords.GetSmoothnessSource(circuit), Is.EqualTo(R09.SmoothnessSource.Uniform));
            Assert.That(circuit.IsKeywordEnabled("_EMISSION_MAP"), Is.False);
            Assert.That(lava.IsKeywordEnabled("_EMISSION_MAP"), Is.False);
            Assert.That(scene.MainLight.intensity, Is.EqualTo(0f));
            foreach (Material material in scene.Materials) Assert.That(material.IsKeywordEnabled("_REFLECTIONS_MANUAL"), Is.True);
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
