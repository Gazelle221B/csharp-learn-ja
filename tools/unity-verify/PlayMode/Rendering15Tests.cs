using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R15 = CSharpLearn.Rendering.DeferredLights;
using R15Editor = CSharpLearn.Rendering.DeferredLights.Editor;

namespace UnityVerify
{
    public sealed class Rendering15Tests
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
        bool previousFog;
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
            previousFog = RenderSettings.fog;
            RenderSettings.fog = false;
            Ambient(new Color(0.2f, 0.2f, 0.2f));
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
            RenderSettings.fog = previousFog;
        }

        // ---- 検証用の URP の設定（一時的に変えて、TearDown で必ず元に戻します） ----------------------------

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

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

        void AddFeature()
        {
            var feature = ScriptableObject.CreateInstance<R15.MyDeferredLightsFeature>();
            feature.name = "MyDeferredLightsFeature (test)";
            addedFeatures.Add(feature);
            UniversalRendererData data = RendererData;
            data.rendererFeatures.Add(feature);
            data.SetDirty();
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
            var host = Track(new GameObject("Rendering 15 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R15.Rendering15Scene>();
            helper.reflectionMode = R15.ReflectionMode.Off;
            Material material = helper.CreateMaterial(tint, metallic, smoothness);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけ");
            return material;
        }

        Renderer NewShape(PrimitiveType type, Material material, Vector3 position, Vector3 scale)
        {
            var shape = Track(GameObject.CreatePrimitive(type));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, type == PrimitiveType.Quad ? Quaternion.Euler(90f, 0f, 0f) : Quaternion.identity);
            shape.transform.localScale = scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            return renderer;
        }

        // 既定は、真上から見下ろす正射影のカメラです。画面の右が +X、上が +Z、一辺 10。
        Camera NewCamera(bool perspective = false)
        {
            var camera = Track(new GameObject("Rendering 15 camera")).AddComponent<Camera>();
            if (perspective)
            {
                camera.transform.SetPositionAndRotation(new Vector3(0f, 4f, -6f), Quaternion.Euler(34f, 0f, 0f));
                camera.fieldOfView = 60f;
            }
            else
            {
                camera.transform.SetPositionAndRotation(new Vector3(0f, 10f, 0f), Quaternion.Euler(90f, 0f, 0f));
                camera.orthographic = true;
                camera.orthographicSize = 5f;
            }
            camera.nearClipPlane = 0.3f;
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

        // 斜め上（下へ 60 度、+Z の向き）から照らす、影を落とす主光源です。
        Light NewSun(LightShadows shadows = LightShadows.Hard)
        {
            var light = Track(new GameObject("Rendering 15 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(60f, 0f, 0f);
            light.color = Color.white;
            light.intensity = 1f;
            light.shadows = shadows;
            RenderSettings.sun = light;
            return light;
        }

        // 床と、影を落とす箱と、金属の球です。箱の影は (−2, 0, 0.5)〜(−2, 0, 1.6) あたりに落ちます。
        void BuildStage()
        {
            NewShape(PrimitiveType.Quad, NewMaterial(new Color(0.6f, 0.6f, 0.6f), 0f, 0.3f), Vector3.zero, new Vector3(10f, 10f, 1f));
            NewShape(PrimitiveType.Cube, NewMaterial(new Color(0.9f, 0.5f, 0.3f), 0f, 0.5f), new Vector3(-2f, 1f, 0f), new Vector3(1f, 2f, 1f));
            NewShape(PrimitiveType.Sphere, NewMaterial(new Color(0.4f, 0.6f, 0.95f), 0.5f, 0.8f), new Vector3(2f, 0.7f, -2f), Vector3.one * 1.4f);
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

        static Color Average(Texture2D image, float u, float v, float half = 0.015f)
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

        // 真上から見下ろすカメラの画面の位置です。
        static Vector2 Top(float x, float z) => new Vector2((x + 5f) / 10f, (z + 5f) / 10f);

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        static float MaxDifference(Color a, Color b) => Mathf.Max(Mathf.Abs(a.r - b.r), Mathf.Max(Mathf.Abs(a.g - b.g), Mathf.Abs(a.b - b.b)));

        static string Rgb(Color c) => $"({c.r:F3}, {c.g:F3}, {c.b:F3})";

        static readonly (string name, float x, float z)[] Points =
        {
            ("箱の影の床", -2f, 1.1f), ("日の当たる床", 2f, 1.1f), ("箱の上の面", -2f, 0f), ("金属度 0.5 の球の上", 2f, -2f), ("手前の床", 0f, -3.5f),
        };

        // ---- テスト --------------------------------------------------------------------------------------

        [Test] public void RD15_自分の光のシェーダーはGバッファと影のキーワードを読む()
        {
            Debug.Log($"Rendering15 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R15.Rendering15Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            var lightModes = new List<string>();
            for (int pass = 0; pass < shader.passCount; pass++)
                lightModes.Add(shader.FindPassTagValue(pass, new ShaderTagId("LightMode")).name);
            Assert.That(lightModes, Is.EquivalentTo(new[] { "UniversalForward", "UniversalGBuffer", "SHADOWCASTER", "DepthOnly" }));
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R15Editor.MyLightingShaderGUI).FullName));

            Shader lighting = Shader.Find(R15.MyDeferredLightsFeature.ShaderName);
            Assert.That(lighting, Is.Not.Null);
            Assert.That(lighting.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(lighting), Is.False);
            foreach (string keyword in new[] { "_MAIN_LIGHT_SHADOWS", "_MAIN_LIGHT_SHADOWS_CASCADE", "_SHADOWS_SOFT", "_GBUFFER_NORMALS_OCT" })
                Assert.That(HasKeyword(lighting, keyword), Is.True, keyword);
            Assert.That((int)R15.DeferredLightsMode.WorldPosition, Is.EqualTo(3), "光のシェーダーの _Mode の番号と同じ");
        }

        [UnityTest] public IEnumerator RD15_自分で足した主光源の光と影はURPの光のパスと同じ色になる()
        {
            BuildStage();
            NewSun();
            Camera camera = NewCamera();
            var view = camera.gameObject.AddComponent<R15.DeferredLightsView>();
            AddFeature();
            SetPath(RenderingMode.Deferred);

            view.mode = R15.DeferredLightsMode.URP;
            yield return Frames();
            Texture2D urp = Read(camera);
            view.mode = R15.DeferredLightsMode.Mine;
            yield return Frames();
            Texture2D mine = Read(camera);

            var lines = new List<string>();
            var urpColors = new Color[Points.Length];
            var mineColors = new Color[Points.Length];
            for (int i = 0; i < Points.Length; i++)
            {
                Vector2 uv = Top(Points[i].x, Points[i].z);
                urpColors[i] = Average(urp, uv.x, uv.y);
                mineColors[i] = Average(mine, uv.x, uv.y);
                lines.Add($"{Points[i].name}: URP {Rgb(urpColors[i])}、自分 {Rgb(mineColors[i])}、差 {MaxDifference(urpColors[i], mineColors[i]):F3}");
            }
            TestContext.WriteLine(string.Join("\n", lines));
            for (int i = 0; i < Points.Length; i++)
            {
                Assert.That(Luma(mineColors[i]), Is.GreaterThan(0.005f), $"{Points[i].name} は描かれる（背景の黒ではない）");
                Assert.That(MaxDifference(urpColors[i], mineColors[i]), Is.LessThan(0.03f), Points[i].name);
            }
            Assert.That(Luma(mineColors[0]), Is.LessThan(Luma(mineColors[1]) - 0.15f), "箱の影は暗い");
        }

        [UnityTest] public IEnumerator RD15_影を省くと影の所だけ明るくなる()
        {
            BuildStage();
            NewSun();
            Camera camera = NewCamera();
            var view = camera.gameObject.AddComponent<R15.DeferredLightsView>();
            AddFeature();
            SetPath(RenderingMode.Deferred);

            view.mode = R15.DeferredLightsMode.Mine;
            yield return Frames();
            Texture2D withShadows = Read(camera);
            view.mode = R15.DeferredLightsMode.MineNoShadows;
            yield return Frames();
            Texture2D noShadows = Read(camera);

            Vector2 shadow = Top(-2f, 1.1f), lit = Top(2f, 1.1f);
            float shadowWith = Luma(Average(withShadows, shadow.x, shadow.y)), shadowWithout = Luma(Average(noShadows, shadow.x, shadow.y));
            float litWith = Luma(Average(withShadows, lit.x, lit.y)), litWithout = Luma(Average(noShadows, lit.x, lit.y));
            TestContext.WriteLine($"箱の影の床: 影あり {shadowWith:F3}、影なし {shadowWithout:F3}\n日の当たる床: 影あり {litWith:F3}、影なし {litWithout:F3}");
            Assert.That(shadowWithout, Is.GreaterThan(shadowWith + 0.15f), "影を省くと、影だった所に光が当たる");
            Assert.That(litWithout, Is.EqualTo(litWith).Within(0.01f), "もともと日の当たる所は変わらない");
            Assert.That(shadowWithout, Is.EqualTo(litWithout).Within(0.02f), "影を省くと、同じ床はどこも同じ明るさ");
        }

        [UnityTest] public IEnumerator RD15_深度から作り直した世界の位置は物の本当の位置と合う()
        {
            BuildStage();
            NewSun();
            Camera camera = NewCamera(perspective: true);
            var view = camera.gameObject.AddComponent<R15.DeferredLightsView>();
            view.mode = R15.DeferredLightsMode.WorldPosition;
            AddFeature();
            SetPath(RenderingMode.Deferred);
            yield return Frames();
            Texture2D image = Read(camera);

            var lines = new List<string>();
            float worst = 0f;
            // 床（y = 0 の平面）の上に写っている点を、画面の位置から光線を飛ばして求め、作り直した位置と比べます。
            foreach (var (u, v) in new[] { (0.2f, 0.15f), (0.5f, 0.3f), (0.8f, 0.2f), (0.35f, 0.55f), (0.85f, 0.6f) })
            {
                Ray ray = camera.ViewportPointToRay(new Vector3(u, v, 0f));
                float distance = -ray.origin.y / ray.direction.y;
                Vector3 expected = ray.GetPoint(distance);
                Color color = Average(image, u, v, 0.005f);
                Vector3 measured = (new Vector3(color.r, color.g, color.b) - Vector3.one * 0.5f) * 8f;
                float error = Vector3.Distance(expected, measured);
                worst = Mathf.Max(worst, error);
                lines.Add($"画面 ({u:F2}, {v:F2}): 本当の位置 {expected:F2}、作り直した位置 {measured:F2}、ずれ {error:F3}");
            }
            TestContext.WriteLine(string.Join("\n", lines) + $"\n最大のずれ {worst:F3}");
            Assert.That(worst, Is.LessThan(0.15f), "色の 1 段（1/255）× 8 ほどのずれまで");

            // 箱の上の面（y = 2）でも確かめます。
            Vector3 boxTop = new Vector3(-2f, 2f, 0f);
            Vector3 viewport = camera.WorldToViewportPoint(boxTop);
            Color top = Average(image, viewport.x, viewport.y, 0.005f);
            Vector3 topMeasured = (new Vector3(top.r, top.g, top.b) - Vector3.one * 0.5f) * 8f;
            TestContext.WriteLine($"箱の上の面の中心: 本当の位置 {boxTop:F2}、作り直した位置 {topMeasured:F2}");
            Assert.That(Vector3.Distance(boxTop, topMeasured), Is.LessThan(0.15f));
        }

        [UnityTest] public IEnumerator RD15_ForwardではGバッファがないので自分の光のパスは何もしない()
        {
            BuildStage();
            NewSun();
            Camera camera = NewCamera();
            var view = camera.gameObject.AddComponent<R15.DeferredLightsView>();
            AddFeature();
            SetPath(RenderingMode.Forward);

            view.mode = R15.DeferredLightsMode.URP;
            yield return Frames();
            Texture2D urp = Read(camera);
            view.mode = R15.DeferredLightsMode.MineNoShadows;
            yield return Frames();
            Texture2D mine = Read(camera);
            Vector2 shadow = Top(-2f, 1.1f);
            float urpShadow = Luma(Average(urp, shadow.x, shadow.y)), mineShadow = Luma(Average(mine, shadow.x, shadow.y));
            TestContext.WriteLine($"Forward の箱の影の床: URP {urpShadow:F3}、MineNoShadows {mineShadow:F3}");
            Assert.That(mineShadow, Is.EqualTo(urpShadow).Within(0.005f), "影は消えない（自分のパスは動かない）");
            for (int i = 0; i < Points.Length; i++)
            {
                Vector2 uv = Top(Points[i].x, Points[i].z);
                Assert.That(MaxDifference(Average(urp, uv.x, uv.y), Average(mine, uv.x, uv.y)), Is.LessThan(0.005f), Points[i].name);
            }
        }

        [UnityTest] public IEnumerator RD15_シーンは主光源とカメラの表示を作り霧を切り破棄すると元に戻す()
        {
            RenderSettings.fog = true;
            var scene = R15.Rendering15Scene.Create(R15.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空と市松模様の2枚の画像と、床・7つの物・ガラスの球の9つのマテリアルです。
            Assert.That(scene.Objects, Has.Count.EqualTo(R15.Rendering15Scene.ObjectCount));
            Assert.That(scene.Materials, Has.Count.EqualTo(R15.Rendering15Scene.ObjectCount + 2));
            Assert.That(owned, Has.Count.EqualTo(R15.Rendering15Scene.ObjectCount + 4));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(scene.MainLight.shadows, Is.Not.EqualTo(LightShadows.None));
            Assert.That(RenderSettings.fog, Is.False, "自分のパスは URP の霧を上書きするので、霧を切る");
            Assert.That(scene.ViewCamera.GetComponent<R15.DeferredLightsView>(), Is.SameAs(scene.View));
            Assert.That(scene.View.mode, Is.EqualTo(R15.DeferredLightsMode.Mine));
            Assert.That(scene.GlassRenderer.sharedMaterial.renderQueue, Is.EqualTo(3000));
            foreach (Renderer shape in scene.Objects) Assert.That(shape.sharedMaterial.renderQueue, Is.EqualTo(2000));

            scene.lightsMode = R15.DeferredLightsMode.WorldPosition;
            scene.lightIntensity = 0.5f;
            scene.ApplySettings();
            Assert.That(scene.View.mode, Is.EqualTo(R15.DeferredLightsMode.WorldPosition));
            Assert.That(scene.MainLight.intensity, Is.EqualTo(0.5f));
            yield return null;

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.fog, Is.True, "霧の設定を元に戻す");
            Assert.That(RenderSettings.sun == null, Is.True);
        }
    }
}
