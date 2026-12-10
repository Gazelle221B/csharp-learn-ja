using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R07 = CSharpLearn.Rendering.Shadows;

namespace UnityVerify
{
    public sealed class Rendering07Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient;
        SphericalHarmonicsL2 previousProbe;
        bool? previousAdditionalShadows;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousSun = RenderSettings.sun;
            previousMode = RenderSettings.ambientMode;
            previousAmbient = RenderSettings.ambientLight;
            previousProbe = RenderSettings.ambientProbe;
            // 環境光を黒にして、影のある所は光が 0 になるようにします。
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.sun = null;
        }

        [TearDown] public void TearDown()
        {
            RestoreAdditionalLightShadows();
            ShaderUtil.allowAsyncCompilation = previousAsync;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            RenderSettings.sun = previousSun;
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbient;
            RenderSettings.ambientProbe = previousProbe;
        }

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        // 検証用の URP アセットは追加の光の影がオフです。スポットライトの影を確かめる間だけオンにして、必ず元に戻します。
        void SetAdditionalLightShadows(bool enabled)
        {
            using var serialized = new SerializedObject(Pipeline);
            SerializedProperty property = serialized.FindProperty("m_AdditionalLightShadowsSupported");
            if (previousAdditionalShadows == null) previousAdditionalShadows = property.boolValue;
            property.boolValue = enabled;
            serialized.ApplyModifiedPropertiesWithoutUndo();
        }

        void RestoreAdditionalLightShadows()
        {
            if (previousAdditionalShadows == null) return;
            using var serialized = new SerializedObject(Pipeline);
            serialized.FindProperty("m_AdditionalLightShadowsSupported").boolValue = previousAdditionalShadows.Value;
            serialized.ApplyModifiedPropertiesWithoutUndo();
            previousAdditionalShadows = null;
        }

        // 非アクティブのまま付けた部品では、Awake も OnDestroy も走りません。
        // 部品が作った物（マテリアル、格子の画像、法線マップ）は、テストの後片付けで破棄します。
        Material NewMaterial()
        {
            var host = new GameObject("Rendering 07 helper");
            host.SetActive(false);
            resources.Add(host);
            var helper = host.AddComponent<R07.Rendering07Scene>();
            Material material = helper.CreateMaterial();
            foreach (Object owned in helper.OwnedResources) resources.Add(owned);
            Assert.That(helper.OwnedResources, Has.Count.EqualTo(3), "マテリアルと地の色と法線マップ");
            Assert.That(resources, Does.Contain(material.GetTexture("_NormalMap")), "部品が作った法線マップも後片付けの一覧に入る");
            // 真っ白で平らな面にして、光と影の明るさだけを比べます。
            material.SetTexture("_MainTex", Texture2D.whiteTexture);
            material.SetFloat("_BumpScale", 0f);
            material.SetFloat("_Smoothness", 0f);
            material.SetColor("_Tint", Color.white);
            return material;
        }

        Light NewLight(LightType type, Vector3 position, Quaternion rotation, float intensity)
        {
            var light = new GameObject($"Rendering 07 {type}").AddComponent<Light>();
            resources.Add(light.gameObject);
            light.type = type;
            light.color = Color.white;
            light.intensity = intensity;
            light.shadows = LightShadows.Hard;
            light.shadowStrength = 1f;
            light.transform.SetPositionAndRotation(position, rotation);
            return light;
        }

        Renderer NewShape(PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            var shape = GameObject.CreatePrimitive(type);
            resources.Add(shape);
            Object.DestroyImmediate(shape.GetComponent<Collider>());
            shape.transform.position = position;
            shape.transform.localScale = scale;
            var renderer = shape.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            return renderer;
        }

        // 上を向いた床（一辺 size）と、真上 height から見下ろす正射影カメラです。画面の右が +X、上が +Z です。
        Camera FloorCamera(Material material, float size, float height = 6f)
        {
            var floor = NewShape(PrimitiveType.Quad, Vector3.zero, new Vector3(size, size, 1f), material);
            floor.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            var camera = new GameObject("Rendering 07 camera").AddComponent<Camera>();
            resources.Add(camera.gameObject);
            camera.transform.SetPositionAndRotation(new Vector3(0f, height, 0f), Quaternion.Euler(90f, 0f, 0f));
            camera.orthographic = true;
            camera.orthographicSize = size * 0.5f;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = height + 10f;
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
        static float Luma(Color32 written)
        {
            Color c = written;
            if (IsLinear) c = c.linear;
            return (c.r + c.g + c.b) / 3f;
        }

        static int Sum(Color32 c) => c.r + c.g + c.b;

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        // 床の上の位置 (x, z) の画素です。
        static Color32 OnFloor(Texture2D image, float size, float x, float z) =>
            image.GetPixel(Pixel(0.5f + x / size), Pixel(0.5f + z / size));

        // 床の中の正方形の範囲で、明るさが最大の半分より暗い画素の割合（縞模様の量）を数えます。
        static float DarkFraction(Texture2D image, float size, float half)
        {
            int dark = 0, total = 0;
            float brightest = 0f;
            var values = new List<float>();
            for (float z = -half; z <= half; z += size / Size)
            {
                for (float x = -half; x <= half; x += size / Size)
                {
                    float value = Luma(OnFloor(image, size, x, z));
                    values.Add(value);
                    brightest = Mathf.Max(brightest, value);
                }
            }
            foreach (float value in values)
            {
                total++;
                if (value < brightest * 0.5f) dark++;
            }
            return brightest <= 0f ? 1f : dark / (float)total;
        }

        [Test] public void RD07_影のシェーダーは光のパスと影を落とすパスを持ちキーワードがそろう()
        {
            Debug.Log($"Rendering07 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R07.Rendering07Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[] { "_Tint", "_MainTex", "_NormalMap", "_BumpScale", "_Metallic", "_Smoothness", "_ReceiveShadowsOff" })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            var material = new Material(shader);
            resources.Add(material);
            Assert.That(material.passCount, Is.EqualTo(2), "光を計算するパスと、影を落とすパス");
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            Assert.That(material.FindPass("ShadowCaster"), Is.GreaterThanOrEqualTo(0));
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[]
            {
                "_MAIN_LIGHT_SHADOWS", "_MAIN_LIGHT_SHADOWS_CASCADE", "_ADDITIONAL_LIGHT_SHADOWS", "_SHADOWS_SOFT",
                "_SHADOWS_SOFT_LOW", "_SHADOWS_SOFT_MEDIUM", "_SHADOWS_SOFT_HIGH", "_CASTING_PUNCTUAL_LIGHT_SHADOW",
                "_RECEIVE_SHADOWS_OFF", "_ADDITIONAL_LIGHTS", "_CLUSTER_LIGHT_LOOP", "_LIGHT_COOKIES",
            })
                Assert.That(keywords, Does.Contain(keyword));
            Assert.That(keywords, Does.Not.Contain("_MAIN_LIGHT_SHADOWS_SCREEN"), "画面の影のキーワードは使わない");
            Assert.That(shader.keywordSpace.FindKeyword(R07.Rendering07Scene.ReceiveShadowsOffKeyword).isValid, Is.True);
            R07.Rendering07Scene.SetReceiveShadows(material, false);
            Assert.That(material.IsKeywordEnabled("_RECEIVE_SHADOWS_OFF"), Is.True);
            Assert.That(material.GetFloat("_ReceiveShadowsOff"), Is.EqualTo(1f));
            R07.Rendering07Scene.SetReceiveShadows(material, true);
            Assert.That(material.IsKeywordEnabled("_RECEIVE_SHADOWS_OFF"), Is.False);
            // 検証用の URP アセットは主ライトの影がオン、カスケード1段です（本文の前提）。
            Assert.That(Pipeline.supportsMainLightShadows, Is.True);
            Assert.That(Pipeline.shadowCascadeCount, Is.EqualTo(1));
        }

        [UnityTest] public IEnumerator RD07_遮る物の下の床は暗くなり影を落とさない設定や受けない設定では明るい()
        {
            const float size = 6f;
            Material material = NewMaterial();
            Camera camera = FloorCamera(material, size);
            // 光は奥 (+Z) へ 45° 下向きに進みます。高さ 1〜2 の箱の影は、床の z = 0.5〜2.5 に落ちます。
            Light sun = NewLight(LightType.Directional, Vector3.zero, Quaternion.Euler(45f, 0f, 0f), 1f);
            RenderSettings.sun = sun;
            Renderer box = NewShape(PrimitiveType.Cube, new Vector3(0f, 1.5f, 0f), Vector3.one, material);

            yield return Frames();
            Texture2D image = Read(camera);
            Color32 shadow = OnFloor(image, size, 0f, 1.5f);
            Color32 lit = OnFloor(image, size, 2f, 1.5f);
            Color32 front = OnFloor(image, size, 0f, -1.5f);
            Assert.That(Sum(lit), Is.GreaterThan(150), $"日の当たる床は明るい {lit}");
            Assert.That(Sum(front), Is.EqualTo(Sum(lit)).Within(12), $"箱の手前の床も同じ明るさ {front} {lit}");
            Assert.That(Sum(shadow), Is.LessThanOrEqualTo(6), $"箱の影の中は光が届かず、環境光も黒なので真っ暗 {shadow}");

            // 影の強さ 0.5 では、影の中は半分の明るさになります（LerpWhiteTo(0, 0.5) = 0.5）。
            sun.shadowStrength = 0.5f;
            yield return Frames();
            image = Read(camera);
            float half = Luma(OnFloor(image, size, 0f, 1.5f)) / Luma(OnFloor(image, size, 2f, 1.5f));
            Assert.That(half, Is.EqualTo(0.5f).Within(0.06f), $"影の強さ 0.5 の明るさの比 {half}");
            sun.shadowStrength = 1f;

            // 箱が影を落とさない（Cast Shadows = Off）と、影は消えます。
            box.shadowCastingMode = ShadowCastingMode.Off;
            yield return Frames();
            image = Read(camera);
            Color32 noCaster = OnFloor(image, size, 0f, 1.5f);
            Assert.That(Sum(noCaster), Is.EqualTo(Sum(lit)).Within(12), $"影を落とさない設定 {noCaster}");

            // 箱は影を落としても、床が影を受けない（_RECEIVE_SHADOWS_OFF）と影は見えません。
            box.shadowCastingMode = ShadowCastingMode.On;
            R07.Rendering07Scene.SetReceiveShadows(material, false);
            yield return Frames();
            image = Read(camera);
            Color32 noReceiver = OnFloor(image, size, 0f, 1.5f);
            Assert.That(Sum(noReceiver), Is.EqualTo(Sum(lit)).Within(12), $"影を受けない設定 {noReceiver}");

            // 光を消すと、影があってもなくても真っ暗です（影は光を減らすだけ）。
            R07.Rendering07Scene.SetReceiveShadows(material, true);
            sun.shadows = LightShadows.None;
            yield return Frames();
            image = Read(camera);
            Assert.That(Sum(OnFloor(image, size, 0f, 1.5f)), Is.EqualTo(Sum(lit)).Within(12), "影なしの光では影が消える");
        }

        [UnityTest] public IEnumerator RD07_バイアスが0で固定のずれも消すと斜めの光で縞模様が出る()
        {
            const float size = 6f;
            Material material = NewMaterial();
            Camera camera = FloorCamera(material, size);
            // 床すれすれ（20°）から当たる光です。床は自分の影を受けます。
            Light sun = NewLight(LightType.Directional, Vector3.zero, Quaternion.Euler(20f, 30f, 0f), 1.5f);
            RenderSettings.sun = sun;

            // URP は影の画像を描くとき、自分で固定のずれ（SetGlobalDepthBias(1, 2.5)）を足します。
            // そのため、Depth Bias と Normal Bias を 0 にしても、平らな床には縞模様が出ません。
            R07.Rendering07Scene.ApplyBias(sun, false, 0f, 0f);
            yield return Frames();
            float zeroWithOffset = DarkFraction(Read(camera), size, 2f);

            // シェーダーの Offset で固定のずれを打ち消すと、床が自分の影を受けて縞模様（シャドウアクネ）になります。
            R07.Rendering07Scene.CancelHardwareOffset(material, true);
            yield return Frames();
            float acne = DarkFraction(Read(camera), size, 2f);

            // 固定のずれがなくても、Depth Bias 1・Normal Bias 1 なら縞模様は消えます。
            R07.Rendering07Scene.ApplyBias(sun, false, 1f, 1f);
            yield return Frames();
            float clean = DarkFraction(Read(camera), size, 2f);

            // URP アセットの値に戻しても同じです。
            R07.Rendering07Scene.ApplyBias(sun, true, 0f, 0f);
            yield return Frames();
            float pipeline = DarkFraction(Read(camera), size, 2f);

            TestContext.WriteLine($"暗い画素の割合 バイアス 0: {zeroWithOffset:P1}、バイアス 0＋固定のずれなし: {acne:P1}、バイアス 1: {clean:P1}、URP アセットの値: {pipeline:P1}");
            Assert.That(zeroWithOffset, Is.LessThan(0.01f), $"URP の固定のずれがあれば、バイアス 0 でも平らな床に縞模様は出ない {zeroWithOffset:P1}");
            Assert.That(acne, Is.GreaterThan(0.1f), $"固定のずれも消すと、面が自分の影で縞模様になる {acne:P1}");
            Assert.That(clean, Is.LessThan(0.01f), $"Depth Bias 1・Normal Bias 1 では縞模様が消える {clean:P1}");
            Assert.That(pipeline, Is.LessThan(0.01f), $"URP アセットのバイアス {Pipeline.shadowDepthBias}・{Pipeline.shadowNormalBias} {pipeline:P1}");
        }

        [UnityTest] public IEnumerator RD07_スポットライトの影は追加の光の影がオンのときだけ落ちる()
        {
            const float size = 6f;
            Material material = NewMaterial();
            Camera camera = FloorCamera(material, size);
            // 真下を向いたスポットライト（x = −1.5、高さ 3）と、その右下に浮かぶ小さな箱です。
            Light spot = NewLight(LightType.Spot, new Vector3(-1.5f, 3f, 0f), Quaternion.Euler(90f, 0f, 0f), 4f);
            spot.range = 10f;
            spot.spotAngle = 120f;
            spot.innerSpotAngle = 110f;
            NewShape(PrimitiveType.Cube, new Vector3(-0.5f, 1.2f, 0f), Vector3.one * 0.5f, material);
            // 光から放射状に伸びた影は、床の x = 0.2〜0.6 あたりに落ちます。比べる場所は、光から同じ距離の z 方向の床です。
            float distance = 1.9f;

            SetAdditionalLightShadows(false);
            yield return Frames();
            Texture2D image = Read(camera);
            Color32 offShadow = OnFloor(image, size, -1.5f + distance, 0f);
            Color32 offReference = OnFloor(image, size, -1.5f, distance);
            Assert.That(Sum(offReference), Is.GreaterThan(60), $"スポットライトの光は届く {offReference}");
            Assert.That(Sum(offShadow), Is.EqualTo(Sum(offReference)).Within(15),
                $"URP アセットで追加の光の影がオフなら、Light の Shadows を設定しても影は落ちない {offShadow} {offReference}");

            SetAdditionalLightShadows(true);
            yield return Frames();
            image = Read(camera);
            Color32 shadow = OnFloor(image, size, -1.5f + distance, 0f);
            Color32 reference = OnFloor(image, size, -1.5f, distance);
            Assert.That(Sum(shadow), Is.LessThan(Sum(reference) / 4), $"追加の光の影がオンなら箱の影が落ちる {shadow} {reference}");
            Assert.That(Sum(reference), Is.EqualTo(Sum(offReference)).Within(15), "影の外の明るさは変わらない");

            // Light の Shadows を None にすると、アセットがオンでも影は落ちません。
            spot.shadows = LightShadows.None;
            yield return Frames();
            image = Read(camera);
            Assert.That(Sum(OnFloor(image, size, -1.5f + distance, 0f)), Is.EqualTo(Sum(reference)).Within(15), "ライトの影なし");
            RestoreAdditionalLightShadows();
            Assert.That(Pipeline.supportsAdditionalLightShadows, Is.False, "URP アセットの設定を元に戻した");
        }

        [UnityTest] public IEnumerator RD07_影の距離より遠い所には影が落ちない()
        {
            const float size = 6f;
            float shadowDistance = Pipeline.shadowDistance;
            Material material = NewMaterial();
            Light sun = NewLight(LightType.Directional, Vector3.zero, Quaternion.Euler(45f, 0f, 0f), 1f);
            RenderSettings.sun = sun;
            NewShape(PrimitiveType.Cube, new Vector3(0f, 1.5f, 0f), Vector3.one, material);

            // 近く（高さ 6）から見ると影があります。
            Camera near = FloorCamera(material, size, 6f);
            yield return Frames();
            Texture2D image = Read(near);
            Color32 nearShadow = OnFloor(image, size, 0f, 1.5f);
            Color32 nearLit = OnFloor(image, size, 2f, 1.5f);
            Assert.That(Sum(nearShadow), Is.LessThan(Sum(nearLit) / 4), $"影の距離 {shadowDistance} の中では影が落ちる {nearShadow}");
            near.enabled = false;

            // 影の距離より 10 遠い所から見ると、同じ床の影が消えます。
            Camera far = FloorCamera(material, size, shadowDistance + 10f);
            yield return Frames();
            image = Read(far);
            Color32 farShadow = OnFloor(image, size, 0f, 1.5f);
            Color32 farLit = OnFloor(image, size, 2f, 1.5f);
            Assert.That(Sum(farLit), Is.EqualTo(Sum(nearLit)).Within(12), "光の明るさは距離で変わらない（平行光）");
            Assert.That(Sum(farShadow), Is.EqualTo(Sum(farLit)).Within(12), $"影の距離の外では影を描かない {farShadow} {farLit}");
        }

        [UnityTest] public IEnumerator RD07_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R07.Rendering07Scene.Create();
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(owned, Has.Count.EqualTo(3), "マテリアルと地の色と法線マップ");
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(scene.MainLight.type, Is.EqualTo(LightType.Directional));
            Assert.That(scene.MainLight.shadows, Is.EqualTo(LightShadows.Hard));
            Assert.That(scene.Spotlight.type, Is.EqualTo(LightType.Spot));
            Assert.That(scene.Spotlight.shadows, Is.EqualTo(LightShadows.Hard));
            Assert.That(scene.FloorRenderer.shadowCastingMode, Is.EqualTo(ShadowCastingMode.Off), "床は影を受けるだけ");
            foreach (Renderer caster in scene.CasterRenderers)
            {
                Assert.That(caster.shadowCastingMode, Is.EqualTo(ShadowCastingMode.On));
                Assert.That(caster.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            }
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_RECEIVE_SHADOWS_OFF"), Is.False);
            Assert.That(scene.MainLight.GetUniversalAdditionalLightData().usePipelineSettings, Is.True);

            scene.receiveShadows = false;
            scene.castShadows = false;
            scene.usePipelineBias = false;
            scene.depthBias = 2f;
            scene.normalBias = 0.5f;
            scene.mainShadows = LightShadows.Soft;
            scene.shadowStrength = 0.6f;
            scene.enableSpotlight = false;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_RECEIVE_SHADOWS_OFF"), Is.True);
            foreach (Renderer caster in scene.CasterRenderers)
                Assert.That(caster.shadowCastingMode, Is.EqualTo(ShadowCastingMode.Off));
            Assert.That(scene.MainLight.GetUniversalAdditionalLightData().usePipelineSettings, Is.False);
            Assert.That(scene.MainLight.shadowBias, Is.EqualTo(2f).Within(1e-5f));
            Assert.That(scene.MainLight.shadowNormalBias, Is.EqualTo(0.5f).Within(1e-5f));
            Assert.That(scene.MainLight.shadows, Is.EqualTo(LightShadows.Soft));
            Assert.That(scene.MainLight.shadowStrength, Is.EqualTo(0.6f).Within(1e-5f));
            Assert.That(scene.Spotlight.enabled, Is.False);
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
