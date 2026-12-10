using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R05 = CSharpLearn.Rendering.MultipleLights;

namespace UnityVerify
{
    public sealed class Rendering05Tests
    {
        const int Size = 256;
        static readonly Color Albedo = new Color(0.8f, 0.8f, 0.8f, 1f);

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient, previousSky, previousEquator, previousGround;
        SphericalHarmonicsL2 previousProbe;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousSun = RenderSettings.sun;
            previousMode = RenderSettings.ambientMode;
            previousAmbient = RenderSettings.ambientLight;
            previousSky = RenderSettings.ambientSkyColor;
            previousEquator = RenderSettings.ambientEquatorColor;
            previousGround = RenderSettings.ambientGroundColor;
            previousProbe = RenderSettings.ambientProbe;
            // 環境光を黒にして、試したい光だけが画面に出るようにします。
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.sun = null;
        }

        [TearDown] public void TearDown()
        {
            ShaderUtil.allowAsyncCompilation = previousAsync;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            RenderSettings.sun = previousSun;
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbient;
            RenderSettings.ambientSkyColor = previousSky;
            RenderSettings.ambientEquatorColor = previousEquator;
            RenderSettings.ambientGroundColor = previousGround;
            RenderSettings.ambientProbe = previousProbe;
        }

        R05.Rendering05Scene Helper()
        {
            var host = new GameObject("Rendering 05 helper");
            host.SetActive(false);
            resources.Add(host);
            return host.AddComponent<R05.Rendering05Scene>();
        }

        // 非アクティブのまま付けた部品では、Awake も OnDestroy も走りません。
        // 部品が作った物（マテリアルと、その中で作る格子の画像など）は、テストの後片付けで破棄します。
        T FromHelper<T>(System.Func<R05.Rendering05Scene, T> create) where T : Object
        {
            R05.Rendering05Scene helper = Helper();
            T created = create(helper);
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            return created;
        }

        Material NewMaterial(R05.LightDebug mode, float smoothness = 0f)
        {
            Material material = FromHelper(helper => helper.CreateMaterial(mode, Albedo, 0f, smoothness));
            Texture albedo = material.GetTexture("_MainTex");
            Assert.That(albedo, Is.Not.Null);
            Assert.That(resources, Does.Contain(albedo), "部品が作った格子の画像も後片付けの一覧に入る");
            // 格子模様のない真っ白な画像にして、光の明るさだけを比べます。
            material.SetTexture("_MainTex", Texture2D.whiteTexture);
            return material;
        }

        Light NewLight(LightType type, Vector3 position, Quaternion rotation, float intensity, float range)
        {
            var light = new GameObject($"Rendering 05 {type}").AddComponent<Light>();
            resources.Add(light.gameObject);
            light.type = type;
            light.color = Color.white;
            light.intensity = intensity;
            light.range = range;
            light.shadows = LightShadows.None;
            light.transform.SetPositionAndRotation(position, rotation);
            return light;
        }

        Camera NewCamera(Vector3 position, Quaternion rotation, float halfHeight)
        {
            var camera = new GameObject("Rendering 05 camera").AddComponent<Camera>();
            resources.Add(camera.gameObject);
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
            var target = new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32);
            target.Create();
            resources.Add(target);
            camera.targetTexture = target;
            return camera;
        }

        // 上を向いた床（一辺 size）と、真上から見下ろす正射影カメラです。画面の右が +X、上が +Z です。
        Camera FloorCamera(Material material, float size)
        {
            var floor = GameObject.CreatePrimitive(PrimitiveType.Quad);
            resources.Add(floor);
            Object.DestroyImmediate(floor.GetComponent<Collider>());
            floor.transform.SetPositionAndRotation(Vector3.zero, Quaternion.Euler(90f, 0f, 0f));
            floor.transform.localScale = new Vector3(size, size, 1f);
            floor.GetComponent<Renderer>().sharedMaterial = material;
            return NewCamera(new Vector3(0f, 6f, 0f), Quaternion.Euler(90f, 0f, 0f), size * 0.5f);
        }

        Texture2D Read(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = new Texture2D(Size, Size, TextureFormat.RGB24, false);
            resources.Add(image);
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

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        // 画面の色を、シェーダーの中で計算した値へ戻します。Linear では sRGB からリニアへ戻します。
        static Color Shaded(Color32 written)
        {
            Color color = written;
            return IsLinear ? color.linear : color;
        }

        static float Luma(Color32 written) { Color c = Shaded(written); return (c.r + c.g + c.b) / 3f; }

        static int Sum(Color32 c) => c.r + c.g + c.b;

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        // 床の上の位置 (x, z) の画素です。
        static Color32 OnFloor(Texture2D image, float size, float x, float z) =>
            image.GetPixel(Pixel(0.5f + x / size), Pixel(0.5f + z / size));

        // URP の DistanceAttenuation（逆二乗に、範囲の端で 0 になる滑らかな係数を掛けたもの）です。
        static float UrpDistanceAttenuation(float distanceSqr, float range)
        {
            float factor = distanceSqr / (range * range);
            float smooth = Mathf.Clamp01(1f - factor * factor);
            return smooth * smooth / distanceSqr;
        }

        [Test] public void RD05_複数ライトのシェーダーが使えて必要なプロパティとキーワードを持つ()
        {
            Debug.Log($"Rendering05 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R05.Rendering05Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[] { "_Tint", "_MainTex", "_Metallic", "_Smoothness", "_LightDebug" })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            int metallic = shader.FindPropertyIndex("_Metallic");
            Assert.That(shader.GetPropertyFlags(metallic) & ShaderPropertyFlags.Gamma, Is.EqualTo(ShaderPropertyFlags.Gamma));
            var material = new Material(shader);
            resources.Add(material);
            Assert.That(material.GetTag("RenderPipeline", false), Is.EqualTo("UniversalPipeline"));
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            Assert.That(material.passCount, Is.EqualTo(1), "URP では ForwardAdd のような追加のパスを使わない");
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[]
            {
                "_LIGHTDEBUG_FULL", "_LIGHTDEBUG_MAINONLY", "_LIGHTDEBUG_ADDITIONALONLY", "_LIGHTDEBUG_VERTEXONLY",
                "_LIGHTDEBUG_INDIRECTSH", "_ADDITIONAL_LIGHTS", "_ADDITIONAL_LIGHTS_VERTEX", "_CLUSTER_LIGHT_LOOP", "_LIGHT_COOKIES",
            })
                Assert.That(keywords, Does.Contain(keyword));
            Assert.That(keywords, Does.Not.Contain("_MAIN_LIGHT_SHADOWS_SCREEN"), "画面の影のキーワードは使わない");
            // デバッグの切り替えは、マテリアルごとのローカルキーワードです。
            Assert.That(shader.keywordSpace.FindKeyword("_LIGHTDEBUG_MAINONLY").isValid, Is.True);
            R05.Rendering05Scene.SetLightDebug(material, R05.LightDebug.IndirectSH);
            Assert.That(material.IsKeywordEnabled("_LIGHTDEBUG_INDIRECTSH"), Is.True);
            Assert.That(material.IsKeywordEnabled("_LIGHTDEBUG_FULL"), Is.False);
            Assert.That(material.GetFloat("_LightDebug"), Is.EqualTo(4f));
        }

        [UnityTest] public IEnumerator RD05_点光源は距離の二乗で暗くなり範囲の外では0になる()
        {
            const float size = 6f, height = 0.5f, range = 2.5f;
            Material material = NewMaterial(R05.LightDebug.AdditionalOnly);
            Camera camera = FloorCamera(material, size);
            Light point = NewLight(LightType.Point, new Vector3(0f, height, 0f), Quaternion.identity, 0.2f, range);

            yield return Frames();
            Texture2D image = Read(camera);
            Color32 center = OnFloor(image, size, 0f, 0f);
            Color32 half = OnFloor(image, size, 0.5f, 0f);
            Color32 one = OnFloor(image, size, 1f, 0f);
            Color32 two = OnFloor(image, size, 0f, 2.1f);
            Color32 outside = OnFloor(image, size, -2.6f, 0f);
            Assert.That(Sum(center), Is.GreaterThan(Sum(half)), $"真下が一番明るい {center} > {half}");
            Assert.That(Sum(half), Is.GreaterThan(Sum(one)), $"離れるほど暗い {half} > {one}");
            Assert.That(Sum(one), Is.GreaterThan(Sum(two)), $"離れるほど暗い {one} > {two}");
            Assert.That(Sum(outside), Is.LessThanOrEqualTo(3), $"範囲 {range} の外は 0 実測 {outside}");
            // 光の向きに対する面の傾き (dot(N, L) = 高さ / 距離) と URP の減衰の式で、明るさの比を確かめます。
            float Expected(float r)
            {
                float distanceSqr = r * r + height * height;
                return UrpDistanceAttenuation(distanceSqr, range) * height / Mathf.Sqrt(distanceSqr);
            }
            float measured = Luma(center) / Luma(half);
            float expected = Expected(0f) / Expected(0.5f);
            Assert.That(measured, Is.EqualTo(expected).Within(expected * 0.1f), $"明るさの比 実測 {measured} 期待 {expected}");

            // 同じ光を頂点ごとに計算すると、床の4つの角（範囲の外）でしか光を求めないので、真ん中も真っ暗です。
            R05.Rendering05Scene.SetLightDebug(material, R05.LightDebug.VertexOnly);
            yield return Frames();
            image = Read(camera);
            Color32 vertexCenter = OnFloor(image, size, 0f, 0f);
            Assert.That(Sum(vertexCenter), Is.LessThanOrEqualTo(3), $"頂点ライトは大きな面の中の光を取りこぼす 実測 {vertexCenter}");
            // 範囲を広げて角まで届くようにすると、頂点の値を混ぜた、なだらかな明るさになります。
            point.range = 20f;
            point.intensity = 30f;
            yield return Frames();
            image = Read(camera);
            Color32 widened = OnFloor(image, size, 0f, 0f);
            Color32 widenedEdge = OnFloor(image, size, 2.5f, 0f);
            bool clustered = ((UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline).rendererDataList[0]
                is UniversalRendererData data && data.renderingMode != RenderingMode.Forward;
            if (!clustered)
            {
                Assert.That(Sum(widened), Is.GreaterThan(3), $"頂点ライトが届く 実測 {widened}");
                Assert.That(Mathf.Abs(Sum(widened) - Sum(widenedEdge)), Is.LessThan(40),
                    $"4つの角の値を混ぜるだけなので、真下の明るい山が出ない {widened} {widenedEdge}");
            }
        }

        [UnityTest] public IEnumerator RD05_スポットライトは円すいの外で0になりクッキーで明暗が入れ替わる()
        {
            const float size = 4f, height = 2f;
            Material material = NewMaterial(R05.LightDebug.AdditionalOnly);
            Camera camera = FloorCamera(material, size);
            Light spot = NewLight(LightType.Spot, new Vector3(0f, height, 0f), Quaternion.Euler(90f, 0f, 0f), 2f, 10f);
            spot.spotAngle = 60f;
            spot.innerSpotAngle = 40f;

            yield return Frames();
            Texture2D image = Read(camera);
            Color32 center = OnFloor(image, size, 0f, 0f);
            Color32 ringPlace = OnFloor(image, size, 0.7f, 0f);
            float coneRadius = height * Mathf.Tan(30f * Mathf.Deg2Rad);
            Color32 outside = OnFloor(image, size, coneRadius + 0.25f, 0f);
            Color32 outsideZ = OnFloor(image, size, 0f, -(coneRadius + 0.25f));
            Assert.That(Sum(center), Is.GreaterThan(Sum(ringPlace)), $"クッキーなしでは真下が一番明るい {center} > {ringPlace}");
            Assert.That(Sum(ringPlace), Is.GreaterThan(30), $"円すいの中は明るい {ringPlace}");
            Assert.That(Sum(outside), Is.LessThanOrEqualTo(3), $"円すいの外は 0 {outside}");
            Assert.That(Sum(outsideZ), Is.LessThanOrEqualTo(3), $"円すいの外は 0 {outsideZ}");

            // 中心が暗く輪が明るいクッキーを付けると、中心と輪の明るさが逆転します。
            Texture2D cookie = FromHelper(helper => helper.CreateRingCookie());
            spot.cookie = cookie;
            yield return Frames();
            image = Read(camera);
            Color32 cookieCenter = OnFloor(image, size, 0f, 0f);
            // 輪の場所は、画像の端が円すいの縁に重なるように写されます。輪の中で一番明るい画素を探します。
            Color32 Brightest(Vector2 direction)
            {
                Color32 best = default;
                for (float r = 0.35f; r <= coneRadius; r += 0.05f)
                {
                    Color32 c = OnFloor(image, size, direction.x * r, direction.y * r);
                    if (Sum(c) > Sum(best)) best = c;
                }
                return best;
            }
            Color32 cookieRing = Brightest(Vector2.right);
            Color32 cookieRingZ = Brightest(Vector2.down);
            Assert.That(Sum(cookieCenter), Is.LessThan(Sum(center) / 4), $"クッキーの中心は暗い {cookieCenter}（なしでは {center}）");
            Assert.That(Sum(cookieRing), Is.GreaterThan(Sum(cookieCenter) + 30), $"輪は中心より明るい {cookieRing} > {cookieCenter}");
            Assert.That(Sum(cookieRingZ), Is.GreaterThan(Sum(cookieCenter) + 30), $"輪はどの向きにも明るい {cookieRingZ}");
            Assert.That(Sum(OnFloor(image, size, coneRadius + 0.25f, 0f)), Is.LessThanOrEqualTo(3), "クッキーがあっても円すいの外は 0");
            Assert.That(R05.Rendering05Scene.RingCookieValue(0f), Is.EqualTo(0f));
            Assert.That(R05.Rendering05Scene.RingCookieValue(0.3f), Is.EqualTo(1f));
        }

        [UnityTest] public IEnumerator RD05_球面調和の環境光は上が空の色で下が地面の色になる()
        {
            Material material = NewMaterial(R05.LightDebug.IndirectSH);
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            resources.Add(sphere);
            Object.DestroyImmediate(sphere.GetComponent<Collider>());
            sphere.GetComponent<Renderer>().sharedMaterial = material;
            Camera camera = NewCamera(new Vector3(0f, 0f, -4f), Quaternion.identity, 0.5f);
            // 直接の光は置きません。上が青・横が黒・下が赤の3色の環境光（Trilight）だけにします。
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0f, 0f, 1f);
            RenderSettings.ambientEquatorColor = Color.black;
            RenderSettings.ambientGroundColor = new Color(1f, 0f, 0f);

            yield return Frames();
            Texture2D image = Read(camera);
            Color top = Shaded(image.GetPixel(Pixel(0.5f), Pixel(0.9f)));
            Color bottom = Shaded(image.GetPixel(Pixel(0.5f), Pixel(0.1f)));
            Color middle = Shaded(image.GetPixel(Pixel(0.5f), Pixel(0.5f)));
            Assert.That(top.b, Is.GreaterThan(top.r + 0.1f), $"上を向く面は空の青 {top}");
            Assert.That(bottom.r, Is.GreaterThan(bottom.b + 0.1f), $"下を向く面は地面の赤 {bottom}");
            Assert.That(top.b, Is.GreaterThan(middle.b), $"横を向く面より上の面が青い {top} {middle}");
            Assert.That(bottom.r, Is.GreaterThan(middle.r), $"横を向く面より下の面が赤い {bottom} {middle}");
            Assert.That(top.g, Is.LessThan(0.05f), "緑はどこにもない");

            // 上下の色を入れ替えると、SH の係数も入れ替わり、上が赤・下が青になります。
            RenderSettings.ambientSkyColor = new Color(1f, 0f, 0f);
            RenderSettings.ambientGroundColor = new Color(0f, 0f, 1f);
            yield return Frames();
            image = Read(camera);
            Color swappedTop = Shaded(image.GetPixel(Pixel(0.5f), Pixel(0.9f)));
            Color swappedBottom = Shaded(image.GetPixel(Pixel(0.5f), Pixel(0.1f)));
            Assert.That(swappedTop.r, Is.GreaterThan(swappedTop.b + 0.1f), $"入れ替え後の上は赤 {swappedTop}");
            Assert.That(swappedBottom.b, Is.GreaterThan(swappedBottom.r + 0.1f), $"入れ替え後の下は青 {swappedBottom}");
            // 9 つの係数（L0 が1・L1 が3・L2 が5）を持つ、2 次までの球面調和です。
            SphericalHarmonicsL2 probe = RenderSettings.ambientProbe;
            // Unity の並びは 0: 定数、1: y、2: z、3: x、4〜8: 2 次です。
            Assert.That(probe[0, 1], Is.GreaterThan(0.01f), "赤は上向き (y) の係数が正");
            Assert.That(probe[2, 1], Is.LessThan(-0.01f), "青は下向きなので y の係数が負");
        }

        [UnityTest] public IEnumerator RD05_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R05.Rendering05Scene.Create(R05.LightDebug.Full);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(owned, Has.Count.EqualTo(3), "マテリアルとアルベドの画像とクッキー");
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(scene.MainLight.type, Is.EqualTo(LightType.Directional));
            Assert.That(scene.PointLight.type, Is.EqualTo(LightType.Point));
            Assert.That(scene.Spotlight.type, Is.EqualTo(LightType.Spot));
            Assert.That(scene.Spotlight.cookie, Is.SameAs(scene.SpotCookie));
            Assert.That(RenderSettings.ambientMode, Is.EqualTo(AmbientMode.Trilight));
            Assert.That(RenderSettings.ambientSkyColor, Is.EqualTo(scene.ambientSkyColor));
            Assert.That(scene.FloorRenderer.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            foreach (Renderer sphere in scene.SphereRenderers) Assert.That(sphere.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_LIGHTDEBUG_FULL"), Is.True);

            scene.debugMode = R05.LightDebug.AdditionalOnly;
            scene.enablePointLight = false;
            scene.enableSpotCookie = false;
            scene.spotAngle = 70f;
            scene.ambientGroundColor = new Color(0.4f, 0.1f, 0.1f, 1f);
            scene.smoothness = 0.8f;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_LIGHTDEBUG_ADDITIONALONLY"), Is.True);
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_LIGHTDEBUG_FULL"), Is.False);
            Assert.That(scene.PointLight.enabled, Is.False);
            Assert.That(scene.Spotlight.cookie, Is.Null);
            Assert.That(scene.Spotlight.spotAngle, Is.EqualTo(70f));
            Assert.That(scene.Spotlight.innerSpotAngle, Is.LessThan(70f));
            Assert.That(RenderSettings.ambientGroundColor, Is.EqualTo(new Color(0.4f, 0.1f, 0.1f, 1f)));
            Assert.That(scene.SurfaceMaterial.GetFloat("_Smoothness"), Is.EqualTo(0.8f).Within(1e-5f));
            yield return null;

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.sun == null, Is.True, "破棄した光は sun から外す");
            Assert.That(RenderSettings.ambientMode, Is.EqualTo(AmbientMode.Flat), "環境光の設定を元に戻す");
            Assert.That(RenderSettings.ambientLight, Is.EqualTo(Color.black));
        }
    }
}
