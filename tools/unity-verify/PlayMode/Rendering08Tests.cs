using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R08 = CSharpLearn.Rendering.Reflections;

namespace UnityVerify
{
    public sealed class Rendering08Tests
    {
        const int Size = 256;

        // キューブマップの6面の色です。+X 赤、−X 緑、+Y 青、−Y 黄、+Z 紫、−Z 水色。
        static readonly Color[] FaceColors =
        {
            new Color(1f, 0f, 0f), new Color(0f, 1f, 0f), new Color(0f, 0f, 1f),
            new Color(1f, 1f, 0f), new Color(1f, 0f, 1f), new Color(0f, 1f, 1f),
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
            // 光源も環境光も置かず、映り込みだけが画面に出るようにします。
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.sun = null;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = Track(FaceCubemap(8, false));
        }

        [TearDown] public void TearDown()
        {
            ShaderUtil.allowAsyncCompilation = previousAsync;
            RenderSettings.sun = previousSun;
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbient;
            RenderSettings.ambientProbe = previousProbe;
            RenderSettings.defaultReflectionMode = previousReflectionMode;
            RenderSettings.customReflectionTexture = previousReflection;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        // 6面を別々の色で塗ったキューブマップです。checker なら面の中を 8 画素ごとの白黒の市松模様にします。
        static Cubemap FaceCubemap(int size, bool checker)
        {
            var cube = new Cubemap(size, TextureFormat.RGBA32, true) { filterMode = FilterMode.Trilinear };
            var pixels = new Color[size * size];
            for (int face = 0; face < 6; face++)
            {
                for (int y = 0; y < size; y++)
                {
                    for (int x = 0; x < size; x++)
                    {
                        bool dark = (x / 8 + y / 8) % 2 == 0;
                        pixels[y * size + x] = checker ? (dark ? new Color(0.05f, 0.05f, 0.05f) : Color.white) : FaceColors[face];
                    }
                }
                cube.SetPixels(pixels, (CubemapFace)face);
            }
            cube.Apply(true);
            return cube;
        }

        // 非アクティブのまま付けた部品では、Awake も OnDestroy も走りません。部品が作った物はテストで片付けます。
        Material NewMaterial(R08.ReflectionMode mode, float metallic, float smoothness)
        {
            var host = Track(new GameObject("Rendering 08 helper"));
            host.SetActive(false);
            var helper = host.AddComponent<R08.Rendering08Scene>();
            helper.reflectionMode = mode;
            Material material = helper.CreateMaterial(Color.white, metallic, smoothness);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(3), "地の色と平らな法線マップとマテリアル");
            material.SetTexture("_MainTex", Texture2D.whiteTexture);
            return material;
        }

        Renderer NewShape(PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale, Material material)
        {
            var shape = Track(GameObject.CreatePrimitive(type));
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, Quaternion.Euler(euler));
            shape.transform.localScale = scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return renderer;
        }

        Camera NewCamera(Vector3 position, Quaternion rotation, float halfHeight)
        {
            var camera = Track(new GameObject("Rendering 08 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, rotation);
            camera.orthographic = true;
            camera.orthographicSize = halfHeight;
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

        static Color At(Texture2D image, float u, float v) => image.GetPixel(Pixel(u), Pixel(v));

        // 一番強い色の成分で、どの面の色かを判定します。
        static bool Looks(Color c, Color face) =>
            Mathf.Abs(c.r - face.r) < 0.25f && Mathf.Abs(c.g - face.g) < 0.25f && Mathf.Abs(c.b - face.b) < 0.25f;

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        // 範囲の中の明るさのばらつき（標準偏差）です。模様がくっきりしているほど大きくなります。
        static float Spread(Texture2D image, float u0, float v0, float u1, float v1)
        {
            var values = new List<float>();
            for (int y = Pixel(v0); y <= Pixel(v1); y++)
            {
                for (int x = Pixel(u0); x <= Pixel(u1); x++) values.Add(Luma(image.GetPixel(x, y)));
            }
            float mean = 0f;
            foreach (float value in values) mean += value;
            mean /= values.Count;
            float variance = 0f;
            foreach (float value in values) variance += (value - mean) * (value - mean);
            return Mathf.Sqrt(variance / values.Count);
        }

        [Test] public void RD08_反射のシェーダーはプローブのキーワードと映り込みの切り替えを持つ()
        {
            Debug.Log($"Rendering08 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R08.Rendering08Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[] { "_Tint", "_MainTex", "_NormalMap", "_Metallic", "_Smoothness", "_Reflections", "_ReceiveShadowsOff" })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            var material = Track(new Material(shader));
            Assert.That(material.passCount, Is.EqualTo(2), "第7回と同じ、光のパスと影を落とすパス");
            Assert.That(material.FindPass("ShadowCaster"), Is.GreaterThanOrEqualTo(0));
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[]
            {
                "_REFLECTION_PROBE_BLENDING", "_REFLECTION_PROBE_BOX_PROJECTION", "_REFLECTION_PROBE_ATLAS",
                "REFLECTION_PROBE_ROTATION", "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF",
                "_MAIN_LIGHT_SHADOWS", "_ADDITIONAL_LIGHT_SHADOWS", "_CASTING_PUNCTUAL_LIGHT_SHADOW",
            })
                Assert.That(keywords, Does.Contain(keyword));
            Assert.That(keywords, Does.Not.Contain("_MAIN_LIGHT_SHADOWS_SCREEN"));
            R08.Rendering08Scene.SetReflectionMode(material, R08.ReflectionMode.Manual);
            Assert.That(material.IsKeywordEnabled("_REFLECTIONS_MANUAL"), Is.True);
            Assert.That(material.IsKeywordEnabled("_REFLECTIONS_URP"), Is.False);
            Assert.That(material.GetFloat("_Reflections"), Is.EqualTo(1f));
            // 検証用の URP アセットは、ボックス投影とプローブのブレンドがオフです（本文の前提）。
            Assert.That(Pipeline.reflectionProbeBoxProjection, Is.False);
            Assert.That(Pipeline.reflectionProbeBlending, Is.False);
        }

        // 球のまわりを大きく囲む、画像を指定したプローブです。RenderSettings の既定の映り込みは、
        // 先に走る別のテストで黒い画像に変わったまま残ることがあるので、テストではプローブで空を決めます。
        ReflectionProbe SkyProbe(Cubemap sky)
        {
            var probe = Track(new GameObject("Rendering 08 sky probe")).AddComponent<ReflectionProbe>();
            probe.transform.position = Vector3.zero;
            probe.size = Vector3.one * 20f;
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = sky;
            probe.boxProjection = false;
            return probe;
        }

        [UnityTest] public IEnumerator RD08_鏡の球は見る向きを法線で折り返した先の空の色を映す()
        {
            SkyProbe(Track(FaceCubemap(8, false)));
            foreach (R08.ReflectionMode mode in new[] { R08.ReflectionMode.URP, R08.ReflectionMode.Manual })
            {
                Material mirror = NewMaterial(mode, 1f, 1f);
                Renderer sphere = NewShape(PrimitiveType.Sphere, Vector3.zero, Vector3.zero, Vector3.one, mirror);
                // −Z 側から +Z を向いて見る正射影カメラです。画面の右が +X、上が +Y です。
                Camera camera = NewCamera(new Vector3(0f, 0f, -4f), Quaternion.identity, 0.5f);
                yield return Frames();
                Texture2D image = Read(camera);
                Color center = At(image, 0.5f, 0.5f);
                Color right = At(image, 0.85f, 0.5f);
                Color left = At(image, 0.15f, 0.5f);
                Color top = At(image, 0.5f, 0.85f);
                Color bottom = At(image, 0.5f, 0.15f);
                TestContext.WriteLine($"{mode}: 中央 {center} 右 {right} 左 {left} 上 {top} 下 {bottom}");
                // 中央は見る向きがそのまま跳ね返り、カメラのいる −Z を映します。
                Assert.That(Looks(center, FaceColors[5]), Is.True, $"{mode}: 中央は −Z の水色 {center}");
                Assert.That(Looks(right, FaceColors[0]), Is.True, $"{mode}: 右は +X の赤 {right}");
                Assert.That(Looks(left, FaceColors[1]), Is.True, $"{mode}: 左は −X の緑 {left}");
                Assert.That(Looks(top, FaceColors[2]), Is.True, $"{mode}: 上は +Y の青 {top}");
                Assert.That(Looks(bottom, FaceColors[3]), Is.True, $"{mode}: 下は −Y の黄 {bottom}");

                // 映り込みを切ると、光も環境光もないので真っ黒です。
                R08.Rendering08Scene.SetReflectionMode(mirror, R08.ReflectionMode.Off);
                yield return Frames();
                image = Read(camera);
                Assert.That(Luma(At(image, 0.5f, 0.5f)), Is.LessThan(0.02f), $"{mode} → Off は映り込みなし");
                Object.DestroyImmediate(sphere.gameObject);
                Object.DestroyImmediate(camera.gameObject);
            }
        }

        [UnityTest] public IEnumerator RD08_粗さを上げるとぼかした段を読み映り込みの模様が消える()
        {
            SkyProbe(Track(FaceCubemap(64, true)));
            var spreads = new Dictionary<float, float>();
            foreach (float smoothness in new[] { 1f, 0.7f, 0.2f })
            {
                Material material = NewMaterial(R08.ReflectionMode.Manual, 1f, smoothness);
                Renderer sphere = NewShape(PrimitiveType.Sphere, Vector3.zero, Vector3.zero, Vector3.one, material);
                Camera camera = NewCamera(new Vector3(0f, 0f, -4f), Quaternion.identity, 0.5f);
                yield return Frames();
                spreads[smoothness] = Spread(Read(camera), 0.3f, 0.3f, 0.7f, 0.7f);
                Object.DestroyImmediate(sphere.gameObject);
                Object.DestroyImmediate(camera.gameObject);
            }
            TestContext.WriteLine($"模様のばらつき 滑らかさ 1: {spreads[1f]:F3}、0.7: {spreads[0.7f]:F3}、0.2: {spreads[0.2f]:F3}");
            Assert.That(spreads[1f], Is.GreaterThan(0.2f), "鏡では市松模様がくっきり映る");
            Assert.That(spreads[0.7f], Is.LessThan(spreads[1f]), "少し粗いと模様がぼける");
            Assert.That(spreads[0.2f], Is.LessThan(0.05f), "とても粗いと 8 画素の市松模様は平均の灰色に溶ける");

            // URP の PerceptualRoughnessToMipmapLevel：r × (1.7 − 0.7r) × 6。滑らかさ 0.2 なら r = 0.8 で約 5.5 段目です。
            float Mip(float smoothness)
            {
                float r = 1f - smoothness;
                return r * (1.7f - 0.7f * r) * 6f;
            }
            Assert.That(Mip(1f), Is.EqualTo(0f));
            Assert.That(Mip(0.2f), Is.EqualTo(5.472f).Within(1e-3f));
            Assert.That(Mip(0f), Is.EqualTo(6f).Within(1e-5f));
        }

        [UnityTest] public IEnumerator RD08_ボックス投影では床の場所によって映る壁が変わる()
        {
            // 中心 (0, 1, 0)、大きさ (4, 3, 4) の箱を持つプローブです。床は y = 0、箱の下の端は y = −0.5 です。
            var probe = Track(new GameObject("Rendering 08 probe")).AddComponent<ReflectionProbe>();
            probe.transform.position = new Vector3(0f, 1f, 0f);
            probe.size = new Vector3(4f, 3f, 4f);
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = Track(FaceCubemap(8, false));
            probe.boxProjection = true;

            const float size = 4f;
            Material manual = NewMaterial(R08.ReflectionMode.Manual, 1f, 1f);
            NewShape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), new Vector3(size, size, 1f), manual);
            // 真上から見下ろすカメラ。床の上の (x, z) は画面の (0.5 + x / 4, 0.5 + z / 4) です。
            Camera camera = NewCamera(new Vector3(0f, 5f, 0f), Quaternion.Euler(90f, 0f, 0f), size * 0.5f);
            Color Floor(Texture2D image, float x, float z) => At(image, 0.5f + x / size, 0.5f + z / size);

            yield return Frames();
            Texture2D image = Read(camera);
            Color center = Floor(image, 0f, 0f);
            Color east = Floor(image, 1.8f, 0f);
            Color west = Floor(image, -1.8f, 0f);
            TestContext.WriteLine($"ボックス投影あり: 中央 {center} 東 {east} 西 {west}");
            // 中央では真上の天井 (0, 2.5, 0) を、プローブの中心 (0, 1, 0) から見るので +Y の青です。
            Assert.That(Looks(center, FaceColors[2]), Is.True, $"中央は +Y の青 {center}");
            // x = 1.8 では、天井の (1.8, 2.5, 0) をプローブの中心から見ると (1.8, 1.5, 0)。x が大きいので +X の赤です。
            Assert.That(Looks(east, FaceColors[0]), Is.True, $"東の端は +X の赤 {east}");
            Assert.That(Looks(west, FaceColors[1]), Is.True, $"西の端は −X の緑 {west}");

            // ボックス投影を切ると、床のどこでも反射の向きは真上なので、全部 +Y の青です。
            probe.boxProjection = false;
            yield return Frames();
            image = Read(camera);
            Color plainEast = Floor(image, 1.8f, 0f);
            Assert.That(Looks(plainEast, FaceColors[2]), Is.True, $"ボックス投影なしでは東の端も青 {plainEast}");

            // URP の関数は、URP アセットの Box Projection がオフだと、プローブ側がオンでも投影しません。
            probe.boxProjection = true;
            R08.Rendering08Scene.SetReflectionMode(manual, R08.ReflectionMode.URP);
            yield return Frames();
            image = Read(camera);
            Color urpEast = Floor(image, 1.8f, 0f);
            Assert.That(Looks(urpEast, FaceColors[2]), Is.True, $"URP アセットの Box Projection がオフなら投影しない {urpEast}");
        }

        [UnityTest] public IEnumerator RD08_リアルタイムのプローブは周りの壁の色を写し取る()
        {
            // 赤（+X）・緑（−X）・青（+Z 奥）・白（−Z 手前）の壁で囲んだ部屋です。壁は光の要らない Unlit で塗ります。
            Material Unlit(Color color)
            {
                var created = Track(new Material(Shader.Find("Universal Render Pipeline/Unlit")));
                created.SetColor("_BaseColor", color);
                return created;
            }
            NewShape(PrimitiveType.Quad, new Vector3(3f, 0f, 0f), new Vector3(0f, 90f, 0f), Vector3.one * 6f, Unlit(Color.red));
            NewShape(PrimitiveType.Quad, new Vector3(-3f, 0f, 0f), new Vector3(0f, -90f, 0f), Vector3.one * 6f, Unlit(Color.green));
            NewShape(PrimitiveType.Quad, new Vector3(0f, 0f, 3f), Vector3.zero, Vector3.one * 6f, Unlit(Color.blue));
            NewShape(PrimitiveType.Quad, new Vector3(0f, 0f, -3f), new Vector3(0f, 180f, 0f), Vector3.one * 6f, Unlit(Color.white));
            Material mirror = NewMaterial(R08.ReflectionMode.Manual, 1f, 1f);
            NewShape(PrimitiveType.Sphere, Vector3.zero, Vector3.zero, Vector3.one, mirror);

            var probe = Track(new GameObject("Rendering 08 realtime probe")).AddComponent<ReflectionProbe>();
            probe.size = Vector3.one * 6f;
            probe.mode = ReflectionProbeMode.Realtime;
            probe.refreshMode = ReflectionProbeRefreshMode.ViaScripting;
            probe.timeSlicingMode = ReflectionProbeTimeSlicingMode.NoTimeSlicing;
            probe.clearFlags = ReflectionProbeClearFlags.SolidColor;
            probe.backgroundColor = Color.black;
            probe.resolution = 64;
            probe.hdr = false;
            // プローブは球の中心にあります。球の内側は裏面なので描かれず、プローブには周りの壁だけが写ります。
            Camera camera = NewCamera(new Vector3(0f, 0f, -2.5f), Quaternion.identity, 0.5f);

            yield return null;
            int id = probe.RenderProbe();
            for (int i = 0; i < 30 && !probe.IsFinishedRendering(id); i++) yield return null;
            Assert.That(probe.IsFinishedRendering(id), Is.True, "プローブを撮り終える");
            Assert.That(probe.texture, Is.Not.Null);
            yield return Frames();
            Texture2D image = Read(camera);
            Color center = At(image, 0.5f, 0.5f);
            Color right = At(image, 0.85f, 0.5f);
            Color left = At(image, 0.15f, 0.5f);
            TestContext.WriteLine($"リアルタイムのプローブ: 中央 {center} 右 {right} 左 {left}");
            Assert.That(Looks(center, Color.white), Is.True, $"中央はカメラの後ろの白い壁 {center}");
            Assert.That(right.r, Is.GreaterThan(right.g + 0.4f), $"右は赤い壁 {right}");
            Assert.That(left.g, Is.GreaterThan(left.r + 0.4f), $"左は緑の壁 {left}");
        }

        [UnityTest] public IEnumerator RD08_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R08.Rendering08Scene.Create(R08.ReflectionMode.URP);
            yield return null;
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // 空のキューブマップ、地の色、平らな法線マップ、7つのマテリアル（床・壁3枚・球3つ）。
            Assert.That(owned, Has.Count.EqualTo(10));
            Assert.That(scene.Materials, Has.Count.EqualTo(7));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(RenderSettings.defaultReflectionMode, Is.EqualTo(DefaultReflectionMode.Custom));
            Assert.That(RenderSettings.customReflectionTexture, Is.SameAs(scene.SkyCubemap));
            Assert.That(scene.Probe.mode, Is.EqualTo(ReflectionProbeMode.Realtime));
            Assert.That(scene.Probe.boxProjection, Is.True);
            Assert.That(scene.Probe.size.x, Is.GreaterThanOrEqualTo(R08.Rendering08Scene.RoomSize.x));
            Assert.That(scene.MirrorRenderer.sharedMaterial.GetFloat("_Metallic"), Is.EqualTo(1f));
            Assert.That(scene.MirrorRenderer.reflectionProbeUsage, Is.EqualTo(ReflectionProbeUsage.BlendProbesAndSkybox));
            foreach (Material material in scene.Materials) Assert.That(material.IsKeywordEnabled("_REFLECTIONS_URP"), Is.True);
            // 空の画像は、上が青く、下が地面の色です。
            Assert.That(R08.Rendering08Scene.SkyColor(Vector3.up, scene.skyTop, scene.skyHorizon, scene.groundColor),
                Is.EqualTo(scene.skyTop));
            Assert.That(R08.Rendering08Scene.SkyColor(Vector3.down, scene.skyTop, scene.skyHorizon, scene.groundColor),
                Is.EqualTo(scene.groundColor));
            Assert.That(R08.Rendering08Scene.CubemapDirection(CubemapFace.PositiveY, 0, 0, 2).y, Is.GreaterThan(0.5f));
            Assert.That(R08.Rendering08Scene.CubemapDirection(CubemapFace.PositiveX, 0, 0, 2).y, Is.GreaterThan(0f),
                "横の面の行 0 は上の端");

            scene.reflectionMode = R08.ReflectionMode.Manual;
            scene.useReflectionProbe = false;
            scene.boxProjection = false;
            scene.roughSmoothness = 0.2f;
            scene.ApplySettings();
            foreach (Material material in scene.Materials)
            {
                Assert.That(material.IsKeywordEnabled("_REFLECTIONS_MANUAL"), Is.True);
                Assert.That(material.IsKeywordEnabled("_REFLECTIONS_URP"), Is.False);
            }
            Assert.That(scene.Probe.enabled, Is.False);
            Assert.That(scene.Probe.boxProjection, Is.False);
            Assert.That(scene.RoughRenderer.sharedMaterial.GetFloat("_Smoothness"), Is.EqualTo(0.2f).Within(1e-5f));
            Assert.That(scene.RenderProbe(), Is.EqualTo(-1), "プローブを使わないときは撮らない");
            yield return null;

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.sun == null, Is.True, "破棄した光は sun から外す");
            Assert.That(RenderSettings.defaultReflectionMode, Is.EqualTo(DefaultReflectionMode.Custom), "既定の映り込みの設定を元に戻す");
            Assert.That(RenderSettings.customReflectionTexture, Is.Not.SameAs(scene.SkyCubemap));
            Assert.That(RenderSettings.ambientLight, Is.EqualTo(Color.black));
        }
    }
}
