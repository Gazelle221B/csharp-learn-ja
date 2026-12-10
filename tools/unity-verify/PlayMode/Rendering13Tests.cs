using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R12 = CSharpLearn.Rendering.SemitransparentShadows;
using R13 = CSharpLearn.Rendering.DeferredShading;
using R13Editor = CSharpLearn.Rendering.DeferredShading.Editor;

namespace UnityVerify
{
    public sealed class Rendering13Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        readonly List<ScriptableRendererFeature> addedFeatures = new List<ScriptableRendererFeature>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        RenderingMode? previousPath;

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
            RestoreRenderer();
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

        // ---- 検証用の URP の設定（一時的に変えて、TearDown で必ず元に戻します） ----------------------------

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        // カメラが使う既定の Universal Renderer アセットです（Rendering Path と Renderer Features はここにあります）。
        static UniversalRendererData RendererData
        {
            get
            {
                using var serialized = new SerializedObject(Pipeline);
                int index = serialized.FindProperty("m_DefaultRendererIndex").intValue;
                return (UniversalRendererData)serialized.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue;
            }
        }

        void SetPath(RenderingMode path)
        {
            UniversalRendererData data = RendererData;
            if (previousPath == null) previousPath = data.renderingMode;
            data.renderingMode = path;
        }

        T AddFeature<T>() where T : ScriptableRendererFeature
        {
            var feature = ScriptableObject.CreateInstance<T>();
            feature.name = typeof(T).Name + " (test)";
            addedFeatures.Add(feature);
            UniversalRendererData data = RendererData;
            data.rendererFeatures.Add(feature);
            data.SetDirty();
            return feature;
        }

        void RestoreRenderer()
        {
            UniversalRendererData data = RendererData;
            bool changed = false;
            foreach (var feature in addedFeatures)
            {
                changed |= data.rendererFeatures.Remove(feature);
                Object.DestroyImmediate(feature);
            }
            addedFeatures.Clear();
            if (previousPath != null)
            {
                data.renderingMode = previousPath.Value;
                previousPath = null;
                changed = true;
            }
            if (changed) data.SetDirty();
        }

        // ---- 場面づくり ----------------------------------------------------------------------------------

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

        // 読み取った画素を、シェーダーが計算していた空間の値に戻します（Linear では sRGB を外します）。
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

        Material NewMaterial(Color tint, float metallic, float smoothness)
        {
            var host = Track(new GameObject("Rendering 13 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R13.Rendering13Scene>();
            helper.reflectionMode = R13.ReflectionMode.Off;
            Material material = helper.CreateMaterial(tint, metallic, smoothness);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけ");
            return material;
        }

        Renderer NewShape(PrimitiveType type, Material material, Vector3 position, Vector3 euler, float scale)
        {
            var shape = Track(GameObject.CreatePrimitive(type));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, Quaternion.Euler(euler));
            shape.transform.localScale = Vector3.one * scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return renderer;
        }

        // −Z の側から +Z を見る正射影のカメラです。画面の右が +X、上が +Y です。
        Camera NewCamera(float halfSize, Vector3? position = null, Vector3? euler = null)
        {
            var camera = Track(new GameObject("Rendering 13 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position ?? new Vector3(0f, 0f, -5f), Quaternion.Euler(euler ?? Vector3.zero));
            camera.orthographic = true;
            camera.orthographicSize = halfSize;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 30f;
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

        Light NewLight(LightType type, Vector3 position, Vector3 euler, Color color, float intensity = 1f, float range = 10f)
        {
            var light = Track(new GameObject("Rendering 13 light")).AddComponent<Light>();
            light.type = type;
            light.transform.SetPositionAndRotation(position, Quaternion.Euler(euler));
            light.color = color;
            light.intensity = intensity;
            light.range = range;
            light.shadows = LightShadows.None;
            if (type == LightType.Directional) RenderSettings.sun = light;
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

        static Color At(Texture2D image, float u, float v) => Shaded(image.GetPixel(Pixel(u), Pixel(v)));

        // 画面の (u, v) を中心に、一辺 2 × half の四角の平均の色です（シェーダーの空間に戻した値）。
        static Color Average(Texture2D image, float u, float v, float half = 0.03f)
        {
            Color sum = Color.clear;
            int count = 0;
            for (int y = Pixel(v - half); y <= Pixel(v + half); y++)
            {
                for (int x = Pixel(u - half); x <= Pixel(u + half); x++)
                {
                    sum += Shaded(image.GetPixel(x, y));
                    count++;
                }
            }
            return sum / count;
        }

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        static float MaxDifference(Color a, Color b) => Mathf.Max(Mathf.Abs(a.r - b.r), Mathf.Max(Mathf.Abs(a.g - b.g), Mathf.Abs(a.b - b.b)));

        static string Rgb(Color c) => $"({c.r:F3}, {c.g:F3}, {c.b:F3})";

        // ---- テスト --------------------------------------------------------------------------------------

        [Test] public void RD13_シェーダーはGバッファのパスを持ちURPのLitと同じ札を付ける()
        {
            Debug.Log($"Rendering13 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R13.Rendering13Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            var lightModes = new List<string>();
            for (int pass = 0; pass < shader.passCount; pass++)
                lightModes.Add(shader.FindPassTagValue(pass, new ShaderTagId("LightMode")).name);
            TestContext.WriteLine("LightMode: " + string.Join(", ", lightModes));
            Assert.That(lightModes, Is.EquivalentTo(new[] { "UniversalForward", "UniversalGBuffer", "SHADOWCASTER", "DepthOnly" }));
            Assert.That(shader.FindSubshaderTagValue(0, new ShaderTagId("UniversalMaterialType")).name, Is.EqualTo("Lit"));
            foreach (string keyword in new[] { "_GBUFFER_NORMALS_OCT", "_RENDER_PASS_ENABLED", "_RENDERING_CUTOUT" })
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R13Editor.MyLightingShaderGUI).FullName));

            Shader view = Shader.Find(R13.GBufferViewFeature.ShaderName);
            Assert.That(view, Is.Not.Null);
            Assert.That(view.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(view), Is.False);
            Assert.That((int)R13.GBufferChannel.Indirect, Is.EqualTo(6), "表示用シェーダーの _Channel の番号と同じ");
        }

        [UnityTest] public IEnumerator RD13_Deferredでも自作シェーダーの物はForwardと同じ明るさで描かれる()
        {
            Ambient(new Color(0.15f, 0.15f, 0.18f));
            NewLight(LightType.Directional, Vector3.zero, new Vector3(35f, -30f, 0f), new Color(1f, 0.95f, 0.9f));
            NewLight(LightType.Point, new Vector3(1.2f, -0.6f, -1.2f), Vector3.zero, new Color(0.4f, 0.6f, 1f), 2f, 3f);
            NewShape(PrimitiveType.Sphere, NewMaterial(new Color(0.85f, 0.4f, 0.3f), 0f, 0.6f), new Vector3(-1f, 0.9f, 0f), Vector3.zero, 1.5f);
            NewShape(PrimitiveType.Cube, NewMaterial(new Color(0.9f, 0.8f, 0.4f), 0.5f, 0.7f), new Vector3(1f, 0.9f, 0f), new Vector3(20f, 30f, 0f), 1.2f);
            Material glow = NewMaterial(new Color(0.2f, 0.2f, 0.2f), 0f, 0.3f);
            glow.SetColor("_EmissionColor", new Color(0.1f, 0.5f, 0.3f));
            NewShape(PrimitiveType.Quad, glow, new Vector3(-1f, -1f, 0f), Vector3.zero, 1.2f);
            NewShape(PrimitiveType.Quad, NewMaterial(new Color(0.7f, 0.7f, 0.75f), 0f, 0.2f), new Vector3(1f, -1f, 0f), Vector3.zero, 1.2f);
            Camera camera = NewCamera(2f);

            var points = new (string name, float u, float v)[]
            {
                ("球の中心", 0.25f, 0.725f), ("球の左上", 0.18f, 0.8f), ("金属度 0.5 の箱", 0.75f, 0.725f),
                ("光る板", 0.25f, 0.25f), ("点光源の当たる板", 0.75f, 0.25f),
            };
            var forward = new Color[points.Length];
            SetPath(RenderingMode.Forward);
            yield return Frames();
            Texture2D forwardImage = Read(camera);
            for (int i = 0; i < points.Length; i++) forward[i] = Average(forwardImage, points[i].u, points[i].v);

            SetPath(RenderingMode.Deferred);
            yield return Frames();
            Texture2D deferredImage = Read(camera);
            var lines = new List<string>();
            float worst = 0f;
            for (int i = 0; i < points.Length; i++)
            {
                Color deferred = Average(deferredImage, points[i].u, points[i].v);
                float difference = MaxDifference(forward[i], deferred);
                worst = Mathf.Max(worst, difference);
                lines.Add($"{points[i].name}: Forward {Rgb(forward[i])}、Deferred {Rgb(deferred)}、差 {difference:F3}");
            }
            TestContext.WriteLine(string.Join("\n", lines) + $"\n最大の差 {worst:F3}");
            for (int i = 0; i < points.Length; i++)
            {
                Color deferred = Average(deferredImage, points[i].u, points[i].v);
                Assert.That(Luma(deferred), Is.GreaterThan(0.03f), $"{points[i].name} は Deferred でも描かれる");
                Assert.That(MaxDifference(forward[i], deferred), Is.LessThan(0.03f), $"{points[i].name} の明るさ");
            }
        }

        [UnityTest] public IEnumerator RD13_Gバッファのパスがない第12回のシェーダーの不透明な物はDeferredでは描かれない()
        {
            Ambient(new Color(0.3f, 0.3f, 0.3f));
            NewLight(LightType.Directional, Vector3.zero, new Vector3(20f, 0f, 0f), Color.white);
            // 左は第12回のシェーダー（UniversalForward だけ）、右はこの回のシェーダー（G バッファのパスあり）です。
            var host = Track(new GameObject("Rendering 12 helper"));
            host.SetActive(false);
            var helper12 = host.AddComponent<R12.Rendering12Scene>();
            helper12.reflectionMode = R12.ReflectionMode.Off;
            Material old = helper12.CreateMaterial(new Color(0.9f, 0.5f, 0.3f), 0f, 0.4f);
            foreach (Object owned in helper12.OwnedResources) resources.Add(owned);
            NewShape(PrimitiveType.Quad, old, new Vector3(-1f, 0f, 0f), Vector3.zero, 1.6f);
            NewShape(PrimitiveType.Quad, NewMaterial(new Color(0.9f, 0.5f, 0.3f), 0f, 0.4f), new Vector3(1f, 0f, 0f), Vector3.zero, 1.6f);
            Camera camera = NewCamera(2f);

            SetPath(RenderingMode.Forward);
            yield return Frames();
            Texture2D forward = Read(camera);
            SetPath(RenderingMode.Deferred);
            yield return Frames();
            Texture2D deferred = Read(camera);
            Color oldForward = Average(forward, 0.25f, 0.5f), oldDeferred = Average(deferred, 0.25f, 0.5f);
            Color newForward = Average(forward, 0.75f, 0.5f), newDeferred = Average(deferred, 0.75f, 0.5f);
            TestContext.WriteLine($"第12回のシェーダー: Forward {Rgb(oldForward)}、Deferred {Rgb(oldDeferred)}\n" +
                $"第13回のシェーダー: Forward {Rgb(newForward)}、Deferred {Rgb(newDeferred)}");
            Assert.That(Luma(oldForward), Is.GreaterThan(0.2f), "Forward では第12回のシェーダーも描かれる");
            Assert.That(Luma(oldDeferred), Is.LessThan(0.01f), "Deferred では UniversalForward だけの不透明な物は描かれない（背景の黒）");
            Assert.That(MaxDifference(newForward, newDeferred), Is.LessThan(0.03f), "G バッファのパスがあれば Deferred でも同じ色");
        }

        [UnityTest] public IEnumerator RD13_Gバッファに面の色と反射の割合と法線となめらかさが書かれる()
        {
            Color tint = new Color(0.8f, 0.45f, 0.2f);
            // 左は金属度 0・なめらかさ 0.3、右は金属度 1・なめらかさ 0.8 で、法線を 30 度だけ右（+X）へ傾けます。
            NewShape(PrimitiveType.Quad, NewMaterial(tint, 0f, 0.3f), new Vector3(-1f, 0.5f, 0f), Vector3.zero, 1.6f);
            NewShape(PrimitiveType.Quad, NewMaterial(tint, 1f, 0.8f), new Vector3(1f, 0.5f, 0f), new Vector3(0f, -30f, 0f), 1.6f);
            Material glow = NewMaterial(Color.black, 0f, 0f);
            glow.SetColor("_EmissionColor", new Color(0.3f, 0.6f, 0.1f));
            NewShape(PrimitiveType.Quad, glow, new Vector3(0f, -1.3f, 0f), Vector3.zero, 1f);
            Camera camera = NewCamera(2f);
            var view = camera.gameObject.AddComponent<R13.GBufferView>();
            AddFeature<R13.GBufferViewFeature>();
            SetPath(RenderingMode.Deferred);

            var results = new Dictionary<R13.GBufferChannel, (Color left, Color right, Color glow)>();
            foreach (R13.GBufferChannel channel in new[]
            {
                R13.GBufferChannel.Albedo, R13.GBufferChannel.Reflectivity, R13.GBufferChannel.Occlusion,
                R13.GBufferChannel.Normal, R13.GBufferChannel.Smoothness, R13.GBufferChannel.Indirect,
            })
            {
                view.channel = channel;
                yield return Frames();
                Texture2D image = Read(camera);
                results[channel] = (Average(image, 0.25f, 0.625f), Average(image, 0.75f, 0.625f), Average(image, 0.5f, 0.175f));
            }
            var lines = new List<string>();
            foreach (var pair in results) lines.Add($"{pair.Key}: 左 {Rgb(pair.Value.left)}、右 {Rgb(pair.Value.right)}、光る板 {Rgb(pair.Value.glow)}");
            TestContext.WriteLine(string.Join("\n", lines));

            Color albedo = Shaded(tint);
            Assert.That(MaxDifference(results[R13.GBufferChannel.Albedo].left, albedo), Is.LessThan(0.02f), "GBuffer0 の RGB は面の色");
            Assert.That(MaxDifference(results[R13.GBufferChannel.Albedo].right, albedo), Is.LessThan(0.02f), "金属でも面の色をそのまま書く");
            // 反射の割合は 0.04 + 0.96 × 金属度です（URP の kDielectricSpec）。
            Assert.That(results[R13.GBufferChannel.Reflectivity].left.r, Is.EqualTo(0.04f).Within(0.01f), "金属度 0 の反射の割合");
            Assert.That(results[R13.GBufferChannel.Reflectivity].right.r, Is.EqualTo(1f).Within(0.01f), "金属度 1 の反射の割合");
            Assert.That(results[R13.GBufferChannel.Occlusion].left.r, Is.EqualTo(1f).Within(0.01f), "遮蔽の画像がないので 1");
            // 正面を向いた板の法線は (0, 0, −1)、右へ 30 度傾けた板は (0.5, 0, −0.866) です。表示は × 0.5 + 0.5。
            Color normalLeft = results[R13.GBufferChannel.Normal].left, normalRight = results[R13.GBufferChannel.Normal].right;
            Assert.That(MaxDifference(normalLeft, new Color(0.5f, 0.5f, 0f)), Is.LessThan(0.02f), "正面の板の法線");
            Assert.That(MaxDifference(normalRight, new Color(0.75f, 0.5f, 0.067f)), Is.LessThan(0.02f), "30 度傾けた板の法線");
            Assert.That(results[R13.GBufferChannel.Smoothness].left.r, Is.EqualTo(0.3f).Within(0.01f));
            Assert.That(results[R13.GBufferChannel.Smoothness].right.r, Is.EqualTo(0.8f).Within(0.01f));
            // 環境光と映り込みは黒なので、GBuffer3 には発光の色だけが入ります。
            Assert.That(MaxDifference(results[R13.GBufferChannel.Indirect].glow, new Color(0.3f, 0.6f, 0.1f)), Is.LessThan(0.02f), "GBuffer3 は発光");
            Assert.That(Luma(results[R13.GBufferChannel.Indirect].left), Is.LessThan(0.01f), "光らない板の GBuffer3 は黒");

            // Forward には G バッファがないので、表示の Renderer Feature は何もしません（完成した絵のまま）。
            SetPath(RenderingMode.Forward);
            view.channel = R13.GBufferChannel.Normal;
            yield return Frames();
            Color forwardLeft = Average(Read(camera), 0.25f, 0.625f);
            TestContext.WriteLine($"Forward で Normal を選んだときの左の板 {Rgb(forwardLeft)}");
            Assert.That(Luma(forwardLeft), Is.LessThan(0.01f), "光も環境光もないので黒（法線の色ではない）");
        }

        [UnityTest] public IEnumerator RD13_透明な物はDeferredでもGバッファに書かずForwardで描かれる()
        {
            Ambient(new Color(0.4f, 0.4f, 0.4f));
            NewLight(LightType.Directional, Vector3.zero, new Vector3(10f, 0f, 0f), Color.white);
            // 奥に不透明な青い板、手前に α 0.5 の赤い Fade の板を、左半分だけ重ねます。
            NewShape(PrimitiveType.Quad, NewMaterial(new Color(0.2f, 0.3f, 0.9f), 0f, 0.2f), new Vector3(0f, 0f, 1f), Vector3.zero, 3f);
            Material fade = NewMaterial(new Color(1f, 0.2f, 0.1f, 0.5f), 0f, 0.2f);
            R13.DeferredShadingKeywords.SetRenderingMode(fade, R13.RenderingMode.Fade);
            NewShape(PrimitiveType.Quad, fade, new Vector3(-0.9f, 0f, 0f), Vector3.zero, 1.6f);
            Camera camera = NewCamera(2f);
            var view = camera.gameObject.AddComponent<R13.GBufferView>();
            AddFeature<R13.GBufferViewFeature>();

            SetPath(RenderingMode.Forward);
            yield return Frames();
            Texture2D forward = Read(camera);
            SetPath(RenderingMode.Deferred);
            yield return Frames();
            Texture2D deferred = Read(camera);
            view.channel = R13.GBufferChannel.Albedo;
            yield return Frames();
            Texture2D albedo = Read(camera);

            Color forwardFade = Average(forward, 0.28f, 0.5f), deferredFade = Average(deferred, 0.28f, 0.5f);
            Color blueOnly = Average(deferred, 0.75f, 0.5f), albedoFade = Average(albedo, 0.28f, 0.5f);
            TestContext.WriteLine($"重なった所: Forward {Rgb(forwardFade)}、Deferred {Rgb(deferredFade)}\n" +
                $"青い板だけの所（Deferred）{Rgb(blueOnly)}\n重なった所の GBuffer0 {Rgb(albedoFade)}");
            Assert.That(MaxDifference(forwardFade, deferredFade), Is.LessThan(0.03f), "透ける板は Deferred でも同じ色に混ざる");
            Assert.That(deferredFade.r, Is.GreaterThan(blueOnly.r + 0.1f), "赤い板が重なっている");
            // G バッファには奥の不透明な板の色しか書かれていません。
            Assert.That(MaxDifference(albedoFade, Shaded(new Color(0.2f, 0.3f, 0.9f))), Is.LessThan(0.02f), "G バッファには透ける板を書かない");
        }

        [UnityTest] public IEnumerator RD13_光が多いとForwardは物ごとの上限で欠けDeferredは全部の光が当たる()
        {
            // 1枚の床の上に、届く範囲が重ならない8つの点光源を並べます。
            NewShape(PrimitiveType.Quad, NewMaterial(new Color(0.8f, 0.8f, 0.8f), 0f, 0.1f), Vector3.zero, new Vector3(90f, 0f, 0f), 8f);
            var lights = new List<Vector3>();
            for (int i = 0; i < 8; i++)
            {
                var position = new Vector3((i % 4 - 1.5f) * 1.8f, 0.4f, (i / 4 - 0.5f) * 2.4f);
                lights.Add(position);
                NewLight(LightType.Point, position, Vector3.zero, Color.white, 1.5f, 0.85f);
            }
            Camera camera = NewCamera(4f, new Vector3(0f, 6f, 0f), new Vector3(90f, 0f, 0f));
            int limit = Pipeline.maxAdditionalLightsCount;

            var lit = new Dictionary<RenderingMode, int>();
            var lines = new List<string>();
            foreach (RenderingMode path in new[] { RenderingMode.Forward, RenderingMode.Deferred })
            {
                SetPath(path);
                yield return Frames();
                Texture2D image = Read(camera);
                int count = 0;
                var values = new List<string>();
                foreach (Vector3 light in lights)
                {
                    Vector3 viewport = camera.WorldToViewportPoint(new Vector3(light.x, 0f, light.z));
                    float brightness = Luma(Average(image, viewport.x, viewport.y, 0.01f));
                    values.Add(brightness.ToString("F2"));
                    if (brightness > 0.1f) count++;
                }
                lit[path] = count;
                lines.Add($"{path}: 光が当たった所 {count} / 8（真下の明るさ {string.Join("、", values)}）");
            }
            TestContext.WriteLine($"URP アセットの Per Object Limit（1つの物に当たる追加の光の上限）{limit}\n" + string.Join("\n", lines));
            Assert.That(limit, Is.LessThan(8), "検証用の URP アセットは、1つの物に当たる光が8つより少ない");
            Assert.That(lit[RenderingMode.Forward], Is.EqualTo(limit), "Forward は1枚の床に上限の数の光しか当てない");
            Assert.That(lit[RenderingMode.Deferred], Is.EqualTo(8), "Deferred は画面の画素ごとに光を足すので、全部の光が当たる");
        }

        [UnityTest] public IEnumerator RD13_シーンは物と光とガラスの球を作りGバッファの表示を選び作った物だけを破棄する()
        {
            var scene = R13.Rendering13Scene.Create(R13.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空と市松模様の2枚の画像と、床・9つの物・ガラスの球の11のマテリアルです。
            Assert.That(owned, Has.Count.EqualTo(13));
            Assert.That(scene.Materials, Has.Count.EqualTo(11));
            Assert.That(scene.Objects, Has.Count.EqualTo(9));
            Assert.That(scene.PointLights, Has.Count.EqualTo(R13.Rendering13Scene.MaxPointLights));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            int enabled = 0;
            foreach (Light light in scene.PointLights) enabled += light.enabled ? 1 : 0;
            Assert.That(enabled, Is.EqualTo(8), "最初は8つの点光源");
            Assert.That(R13.DeferredShadingKeywords.GetRenderingMode(scene.GlassRenderer.sharedMaterial), Is.EqualTo(R13.RenderingMode.Transparent));
            Assert.That(scene.GlassRenderer.sharedMaterial.renderQueue, Is.EqualTo(3000), "透明なので G バッファのパス（2500 まで）では描かれない");
            foreach (Renderer shape in scene.Objects) Assert.That(shape.sharedMaterial.renderQueue, Is.EqualTo(2000));
            Assert.That(scene.ViewCamera.GetComponent<R13.GBufferView>(), Is.SameAs(scene.View));

            scene.pointLightCount = 12;
            scene.gBufferChannel = R13.GBufferChannel.Normal;
            scene.glassAlpha = 0.6f;
            scene.ApplySettings();
            enabled = 0;
            foreach (Light light in scene.PointLights) enabled += light.enabled ? 1 : 0;
            Assert.That(enabled, Is.EqualTo(12));
            Assert.That(scene.View.channel, Is.EqualTo(R13.GBufferChannel.Normal));
            Assert.That(scene.GlassRenderer.sharedMaterial.GetColor("_Tint").a, Is.EqualTo(0.6f).Within(1e-5f));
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
