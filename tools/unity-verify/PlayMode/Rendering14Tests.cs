using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R14 = CSharpLearn.Rendering.Fog;
using R14Editor = CSharpLearn.Rendering.Fog.Editor;

namespace UnityVerify
{
    public sealed class Rendering14Tests
    {
        const int Size = 256;
        const float Near = 0.3f;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        bool previousFog;
        FogMode previousFogMode;
        Color previousFogColor;
        float previousFogDensity, previousFogStart, previousFogEnd;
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
            previousFogMode = RenderSettings.fogMode;
            previousFogColor = RenderSettings.fogColor;
            previousFogDensity = RenderSettings.fogDensity;
            previousFogStart = RenderSettings.fogStartDistance;
            previousFogEnd = RenderSettings.fogEndDistance;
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
            RenderSettings.fog = previousFog;
            RenderSettings.fogMode = previousFogMode;
            RenderSettings.fogColor = previousFogColor;
            RenderSettings.fogDensity = previousFogDensity;
            RenderSettings.fogStartDistance = previousFogStart;
            RenderSettings.fogEndDistance = previousFogEnd;
        }

        // ---- 検証用の URP の設定（Rendering Path だけを一時的に変えて、TearDown で必ず元に戻します） ----------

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

        void RestoreRenderer()
        {
            if (previousPath == null) return;
            UniversalRendererData data = RendererData;
            data.renderingMode = previousPath.Value;
            previousPath = null;
            data.SetDirty();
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

        static void Fog(FogMode mode, float density = 0.1f, float start = 1f, float end = 11f)
        {
            RenderSettings.fog = true;
            RenderSettings.fogMode = mode;
            RenderSettings.fogColor = Color.white;
            RenderSettings.fogDensity = density;
            RenderSettings.fogStartDistance = start;
            RenderSettings.fogEndDistance = end;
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

        // 黒い物（光も環境光も黒）に白い霧を掛けると、画素の明るさがそのまま「霧の色の割合」になります。
        Material NewMaterial(Color tint, bool byDistance = false)
        {
            var host = Track(new GameObject("Rendering 14 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R14.Rendering14Scene>();
            helper.reflectionMode = R14.ReflectionMode.Off;
            helper.fogByDistance = byDistance;
            Material material = helper.CreateMaterial(tint, 0f, 0f);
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

        // 原点から +Z を見るカメラです。画面の右が +X、上が +Y。縦の視野は 60 度、Near は 0.3。
        Camera NewCamera(bool orthographic = false)
        {
            var camera = Track(new GameObject("Rendering 14 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(Vector3.zero, Quaternion.identity);
            camera.orthographic = orthographic;
            camera.orthographicSize = 3f;
            camera.fieldOfView = 60f;
            camera.nearClipPlane = Near;
            camera.farClipPlane = 50f;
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

        // 画面の (u, v) に、カメラから深度 depth の所で、画面の幅の width だけを占める正方形の板を置きます。
        Renderer QuadAt(Material material, float u, float v, float depth, float width)
        {
            float half = Mathf.Tan(30f * Mathf.Deg2Rad) * depth;
            var position = new Vector3((u - 0.5f) * 2f * half, (v - 0.5f) * 2f * half, depth);
            return NewShape(PrimitiveType.Quad, material, position, Vector3.zero, width * 2f * half);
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

        static Color Average(Texture2D image, float u, float v, float half = 0.02f)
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

        // 霧の色（白）の割合 = 1 − 物の色が残る割合。
        static float FogAmount(FogMode mode, float z, float density = 0.1f, float start = 1f, float end = 11f) =>
            1f - R14.Rendering14Scene.RemainingFraction(mode, z, density, start, end);

        // ---- テスト --------------------------------------------------------------------------------------

        [Test] public void RD14_シェーダーは霧の3つの式と距離の切り替えのキーワードを持つ()
        {
            Debug.Log($"Rendering14 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R14.Rendering14Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string keyword in new[] { "FOG_LINEAR", "FOG_EXP", "FOG_EXP2", R14.Rendering14Scene.FogDistanceKeyword })
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            var lightModes = new List<string>();
            for (int pass = 0; pass < shader.passCount; pass++)
                lightModes.Add(shader.FindPassTagValue(pass, new ShaderTagId("LightMode")).name);
            Assert.That(lightModes, Is.EquivalentTo(new[] { "UniversalForward", "UniversalGBuffer", "SHADOWCASTER", "DepthOnly" }));
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R14Editor.MyLightingShaderGUI).FullName));

            Material material = NewMaterial(Color.black);
            Assert.That(material.IsKeywordEnabled(R14.Rendering14Scene.FogDistanceKeyword), Is.False, "最初は深度");
            R14.Rendering14Scene.SetFogByDistance(material, true);
            Assert.That(material.IsKeywordEnabled(R14.Rendering14Scene.FogDistanceKeyword), Is.True);
            Assert.That(material.GetFloat("_FogDistance"), Is.EqualTo(1f));
        }

        [UnityTest] public IEnumerator RD14_霧の3つの式で遠い物ほど霧の色に近づく()
        {
            SetPath(RenderingMode.Forward);
            Material black = NewMaterial(Color.black);
            float[] depths = { 2f, 4f, 7f, 10f };
            for (int i = 0; i < depths.Length; i++) QuadAt(black, 0.2f + 0.2f * i, 0.5f, depths[i], 0.12f);
            Camera camera = NewCamera();

            var lines = new List<string>();
            foreach (var (mode, density) in new[] { (FogMode.Linear, 0f), (FogMode.Exponential, 0.15f), (FogMode.ExponentialSquared, 0.12f) })
            {
                Fog(mode, density, 1f, 11f);
                yield return Frames();
                Texture2D image = Read(camera);
                var measured = new List<string>();
                var fogs = new float[depths.Length];
                for (int i = 0; i < depths.Length; i++)
                {
                    fogs[i] = Luma(Average(image, 0.2f + 0.2f * i, 0.5f));
                    float z = depths[i] - Near;
                    // 参考に、√ln2 を掛けない e の式（Catlike Coding の元の式）も並べます。
                    string reference = mode == FogMode.Exponential ? $"、√ln2 なし {1f - Mathf.Exp(-density * z):F3}" : "";
                    measured.Add($"深度 {depths[i]}: 霧 {fogs[i]:F3}（式 {FogAmount(mode, z, density, 1f, 11f):F3}{reference}）");
                }
                lines.Add($"{mode}: " + string.Join("、", measured));
                TestContext.WriteLine(lines[lines.Count - 1]);
                for (int i = 0; i < depths.Length; i++)
                {
                    if (i > 0) Assert.That(fogs[i], Is.GreaterThan(fogs[i - 1]), $"{mode}: 遠いほど霧が濃い");
                    Assert.That(fogs[i], Is.EqualTo(FogAmount(mode, depths[i] - Near, density, 1f, 11f)).Within(0.02f), $"{mode} 深度 {depths[i]}");
                }
            }

            RenderSettings.fog = false;
            yield return Frames();
            Assert.That(Luma(Average(Read(camera), 0.8f, 0.5f)), Is.LessThan(0.01f), "霧をオフにすると黒い板は黒のまま");
        }

        [UnityTest] public IEnumerator RD14_距離で決めると画面の端の物ほど霧が濃くなる()
        {
            SetPath(RenderingMode.Forward);
            Fog(FogMode.ExponentialSquared, 0.12f);
            // 深度 6 の所に、画面いっぱいの板を2枚（上半分は深度、下半分は距離）置きます。
            QuadAt(NewMaterial(Color.black), 0.5f, 0.75f, 6f, 1.05f).transform.localScale = new Vector3(8f, 3.46f, 1f);
            QuadAt(NewMaterial(Color.black, true), 0.5f, 0.25f, 6f, 1.05f).transform.localScale = new Vector3(8f, 3.46f, 1f);
            Camera camera = NewCamera();
            yield return Frames();
            Texture2D image = Read(camera);

            float half = Mathf.Tan(30f * Mathf.Deg2Rad) * 6f;
            float edgeX = (0.95f - 0.5f) * 2f * half;
            float distanceCenter = new Vector3(0f, -0.5f * half, 6f).magnitude;
            float distanceEdge = new Vector3(edgeX, -0.5f * half, 6f).magnitude;
            float depthCenter = Luma(Average(image, 0.5f, 0.75f)), depthEdge = Luma(Average(image, 0.95f, 0.75f, 0.01f));
            float distCenter = Luma(Average(image, 0.5f, 0.25f)), distEdge = Luma(Average(image, 0.95f, 0.25f, 0.01f));
            TestContext.WriteLine($"深度で決める: 中央 {depthCenter:F3}、右端 {depthEdge:F3}（式 {FogAmount(FogMode.ExponentialSquared, 6f - Near, 0.12f):F3}）\n" +
                $"距離で決める: 中央 {distCenter:F3}（距離 {distanceCenter:F2}、式 {FogAmount(FogMode.ExponentialSquared, distanceCenter - Near, 0.12f):F3}）、" +
                $"右端 {distEdge:F3}（距離 {distanceEdge:F2}、式 {FogAmount(FogMode.ExponentialSquared, distanceEdge - Near, 0.12f):F3}）");
            Assert.That(depthEdge, Is.EqualTo(depthCenter).Within(0.01f), "深度は、同じ板の上ならどこでも同じ");
            Assert.That(distEdge, Is.GreaterThan(distCenter + 0.03f), "距離は、画面の端ほど長い");
            Assert.That(distCenter, Is.EqualTo(FogAmount(FogMode.ExponentialSquared, distanceCenter - Near, 0.12f)).Within(0.02f));
            Assert.That(distEdge, Is.EqualTo(FogAmount(FogMode.ExponentialSquared, distanceEdge - Near, 0.12f)).Within(0.02f));
        }

        [UnityTest] public IEnumerator RD14_DeferredではURPが深度で霧を掛け距離の切り替えは効かない()
        {
            Fog(FogMode.ExponentialSquared, 0.12f);
            float[] depths = { 2f, 5f, 9f };
            Material byDepth = NewMaterial(Color.black);
            Material byDistance = NewMaterial(Color.black, true);
            for (int i = 0; i < depths.Length; i++) QuadAt(byDepth, 0.2f + 0.3f * i, 0.7f, depths[i], 0.15f);
            // 右端の、距離で決める板です（距離と深度の差が大きい所）。
            QuadAt(byDistance, 0.9f, 0.25f, 5f, 0.15f);
            // 透明な板は Deferred でも Forward で描かれるので、自分のシェーダーが霧を掛けます。
            Material glass = NewMaterial(new Color(0f, 0f, 0f, 1f));
            R14.FogKeywords.SetRenderingMode(glass, R14.RenderingMode.Transparent);
            QuadAt(glass, 0.3f, 0.25f, 5f, 0.15f);
            Camera camera = NewCamera();

            SetPath(RenderingMode.Forward);
            yield return Frames();
            Texture2D forward = Read(camera);
            SetPath(RenderingMode.Deferred);
            yield return Frames();
            Texture2D deferred = Read(camera);

            var lines = new List<string>();
            for (int i = 0; i < depths.Length; i++)
            {
                float f = Luma(Average(forward, 0.2f + 0.3f * i, 0.7f)), d = Luma(Average(deferred, 0.2f + 0.3f * i, 0.7f));
                lines.Add($"深度 {depths[i]}: Forward {f:F3}、Deferred {d:F3}");
                Assert.That(d, Is.EqualTo(f).Within(0.02f), $"深度 {depths[i]} の霧は Forward と同じ");
            }
            float distForward = Luma(Average(forward, 0.9f, 0.25f, 0.01f)), distDeferred = Luma(Average(deferred, 0.9f, 0.25f, 0.01f));
            float glassForward = Luma(Average(forward, 0.3f, 0.25f, 0.01f)), glassDeferred = Luma(Average(deferred, 0.3f, 0.25f, 0.01f));
            float depthFog = FogAmount(FogMode.ExponentialSquared, 5f - Near, 0.12f);
            lines.Add($"距離で決める板: Forward {distForward:F3}、Deferred {distDeferred:F3}（深度の式 {depthFog:F3}）");
            lines.Add($"透明な板: Forward {glassForward:F3}、Deferred {glassDeferred:F3}");
            TestContext.WriteLine(string.Join("\n", lines));
            Assert.That(distForward, Is.GreaterThan(depthFog + 0.03f), "Forward では距離で決めた霧のほうが濃い");
            Assert.That(distDeferred, Is.EqualTo(depthFog).Within(0.02f), "Deferred の霧は深度だけで決まる");
            Assert.That(glassDeferred, Is.EqualTo(glassForward).Within(0.02f), "透明な物は Deferred でも自分のシェーダーの霧");
            Assert.That(glassDeferred, Is.EqualTo(depthFog).Within(0.02f));
        }

        [UnityTest] public IEnumerator RD14_正射影のカメラではDeferredの霧が掛からない()
        {
            Fog(FogMode.Linear, 0f, 1f, 11f);
            NewShape(PrimitiveType.Quad, NewMaterial(Color.black), new Vector3(0f, 0f, 6f), Vector3.zero, 2f);
            Camera camera = NewCamera(orthographic: true);

            SetPath(RenderingMode.Forward);
            yield return Frames();
            float forward = Luma(Average(Read(camera), 0.5f, 0.5f));
            SetPath(RenderingMode.Deferred);
            yield return Frames();
            float deferred = Luma(Average(Read(camera), 0.5f, 0.5f));
            float expected = FogAmount(FogMode.Linear, 6f - Near);
            TestContext.WriteLine($"正射影のカメラ、深度 6 の黒い板: Forward {forward:F3}（式 {expected:F3}）、Deferred {deferred:F3}");
            Assert.That(forward, Is.EqualTo(expected).Within(0.02f), "Forward は正射影でも霧");
            Assert.That(deferred, Is.LessThan(0.01f), "Deferred の霧の段階は、正射影のカメラでは飛ばされる");
        }

        [UnityTest] public IEnumerator RD14_シーンは霧の設定を書き込み破棄すると元に戻す()
        {
            RenderSettings.fog = false;
            RenderSettings.fogMode = FogMode.Linear;
            RenderSettings.fogDensity = 0.01f;
            var scene = R14.Rendering14Scene.Create(R14.ReflectionMode.URP);
            resources.Add(scene.gameObject);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空と市松模様の2枚の画像と、床・18の物・ガラスの球の20のマテリアルです。
            Assert.That(scene.Objects, Has.Count.EqualTo(R14.Rendering14Scene.Rows * 2));
            Assert.That(scene.Materials, Has.Count.EqualTo(R14.Rendering14Scene.Rows * 2 + 2));
            Assert.That(owned, Has.Count.EqualTo(R14.Rendering14Scene.Rows * 2 + 4));
            Assert.That(RenderSettings.fog, Is.True);
            Assert.That(RenderSettings.fogMode, Is.EqualTo(FogMode.ExponentialSquared));
            Assert.That(RenderSettings.fogDensity, Is.EqualTo(scene.fogDensity));
            Assert.That(scene.ViewCamera.backgroundColor, Is.EqualTo(scene.fogColor), "背景も霧の色");
            Assert.That(scene.GlassRenderer.sharedMaterial.renderQueue, Is.EqualTo(3000));

            scene.fogMode = FogMode.Linear;
            scene.fogByDistance = true;
            scene.ApplySettings();
            Assert.That(RenderSettings.fogMode, Is.EqualTo(FogMode.Linear));
            foreach (Material material in scene.Materials)
                Assert.That(material.IsKeywordEnabled(R14.Rendering14Scene.FogDistanceKeyword), Is.True);
            yield return null;

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.fog, Is.False, "霧のオンとオフを元に戻す");
            Assert.That(RenderSettings.fogMode, Is.EqualTo(FogMode.Linear));
            Assert.That(RenderSettings.fogDensity, Is.EqualTo(0.01f));
            Assert.That(RenderSettings.sun == null, Is.True);
        }
    }
}
