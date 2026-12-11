using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using R18 = CSharpLearn.Rendering.RealtimeGI;
using R18Editor = CSharpLearn.Rendering.RealtimeGI.Editor;

namespace UnityVerify
{
    // リアルタイム GI の下準備をしたシーンは UnityVerify.Setup が毎回作ります。LOD のテストは焼かずに作った場面で行います。
    public sealed class Rendering18Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        bool previousSynchronous;
        float previousLodBias;
        Scene previousActive;
        Scene baked;
        R18.Rendering18Scene controller;

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            // リアルタイム GI を、光や発光を変えたその場で計算し直すようにします（ふだんは数フレームかけて追いつきます）。
            previousSynchronous = DynamicGI.synchronousMode;
            DynamicGI.synchronousMode = true;
            previousLodBias = QualitySettings.lodBias;
        }

        [UnityTearDown] public IEnumerator TearDown()
        {
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            if (baked.IsValid() && baked.isLoaded)
            {
                if (previousActive.IsValid() && previousActive.isLoaded) SceneManager.SetActiveScene(previousActive);
                yield return SceneManager.UnloadSceneAsync(baked);
                LightProbes.Tetrahedralize();
                yield return null;
            }
            baked = default;
            controller = null;
            DynamicGI.synchronousMode = previousSynchronous;
            QualitySettings.lodBias = previousLodBias;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        IEnumerator LoadBaked()
        {
            previousActive = SceneManager.GetActiveScene();
            yield return SceneManager.LoadSceneAsync(RenderingBakedScenes.RealtimeGI, LoadSceneMode.Additive);
            baked = SceneManager.GetSceneByPath(RenderingBakedScenes.RealtimeGI);
            Assert.That(baked.isLoaded, Is.True, "シーンを読み込めた");
            SceneManager.SetActiveScene(baked);
            LightProbes.Tetrahedralize();
            foreach (GameObject root in baked.GetRootGameObjects())
            {
                foreach (Camera camera in root.GetComponentsInChildren<Camera>()) camera.enabled = false;
                if (controller == null) controller = root.GetComponentInChildren<R18.Rendering18Scene>();
            }
            Assert.That(controller, Is.Not.Null, "場面のコンポーネント");
            for (int i = 0; i < 4; i++) yield return null;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        static Color Shaded(Color c) => IsLinear ? c.linear : c;

        Camera NewCamera(bool topDown = true)
        {
            var camera = Track(new GameObject("Rendering 18 camera")).AddComponent<Camera>();
            if (topDown)
            {
                // 真上から見下ろす正射影のカメラです。画面の右が +X、上が +Z、一辺 10。
                camera.transform.SetPositionAndRotation(new Vector3(0f, 10f, 0f), Quaternion.Euler(90f, 0f, 0f));
                camera.orthographic = true;
                camera.orthographicSize = 5f;
            }
            else
            {
                camera.fieldOfView = 60f;
            }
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

        IEnumerator Render(Camera camera, System.Action<Texture2D> done)
        {
            for (int i = 0; i < 4; i++) yield return null;
            camera.Render();
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(Size, Size, TextureFormat.RGB24, false));
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            done(image);
        }

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        // 真上から見た床の点 (x, z) の周りの平均です。
        static Color Top(Texture2D image, float x, float z, float half = 0.12f)
        {
            Color sum = Color.clear;
            int count = 0;
            for (int py = Pixel((z - half + 5f) / 10f); py <= Pixel((z + half + 5f) / 10f); py++)
            {
                for (int px = Pixel((x - half + 5f) / 10f); px <= Pixel((x + half + 5f) / 10f); px++)
                {
                    sum += Shaded(image.GetPixel(px, py));
                    count++;
                }
            }
            return sum / count;
        }

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        static float Green(Color c) => c.g - (c.r + c.b) * 0.5f;

        static float MaxDifference(Color a, Color b) => Mathf.Max(Mathf.Abs(a.r - b.r), Mathf.Max(Mathf.Abs(a.g - b.g), Mathf.Abs(a.b - b.b)));

        // 箱の影の中（直接の光は来ず、跳ね返った光だけ）と、発光する箱のすぐ横の床です。
        static readonly Vector2 ShadowFloor = new Vector2(-2f, 2.8f);
        static readonly Vector2 NearEmitterFloor = new Vector2(3f, -1.6f);
        // 棒の両端の上と、その横の床です。右端は発光する箱の近くです。
        static readonly Vector2 BarRightTop = new Vector2(1.8f, -2.5f);
        static readonly Vector2 BarLeftTop = new Vector2(-3.1f, -2.5f);
        static readonly Vector2 BarRightFloor = new Vector2(1.8f, -1.95f);
        static readonly Vector2 BarLeftFloor = new Vector2(-3.1f, -1.95f);

        // ---- テスト ----------------------------------------------------------------------------------------

        [UnityTest] public IEnumerator RD18_シェーダーはリアルタイムGIとクロスフェードのキーワードを持ちURPはLPPVを使わない()
        {
            Shader shader = Shader.Find(R18.Rendering18Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            foreach (string keyword in new[] { "LIGHTMAP_ON", "DYNAMICLIGHTMAP_ON", "LOD_FADE_CROSSFADE", "SHADOWS_SHADOWMASK" })
            {
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            }
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R18Editor.MyLightingShaderGUI).FullName));

            yield return null;
            SupportedRenderingFeatures features = SupportedRenderingFeatures.active;
            TestContext.WriteLine($"enlighten {features.enlighten} lightProbeProxyVolumes {features.lightProbeProxyVolumes} " +
                $"LOD クロスフェード {Pipeline.enableLODCrossFade} {Pipeline.lodCrossFadeDitheringType}");
            Assert.That(features.enlighten, Is.True, "URP 17 でもリアルタイム GI（Enlighten）を使える");
            Assert.That(features.lightProbeProxyVolumes, Is.False, "URP は Light Probe Proxy Volume を使わない");
            Assert.That(Pipeline.enableLODCrossFade, Is.True, "URP のアセットで LOD のクロスフェードが有効");
        }

        [UnityTest] public IEnumerator RD18_リアルタイムGIは光の強さを変えると跳ね返った光もついてくる()
        {
            yield return LoadBaked();
            Assert.That(controller.FloorRenderer.realtimeLightmapIndex, Is.GreaterThanOrEqualTo(0), "床はリアルタイム GI のライトマップを持つ");
            Assert.That(controller.FloorRenderer.lightmapIndex, Is.LessThan(0), "焼いたライトマップは持たない");
            Camera camera = NewCamera();
            var shadow = new List<Color>();
            foreach (float intensity in new[] { 1f, 0.3f, 0f, 1f })
            {
                controller.lightIntensity = intensity;
                controller.ApplySettings();
                for (int i = 0; i < 10; i++) yield return null;
                Texture2D image = null;
                yield return Render(camera, result => image = result);
                shadow.Add(Top(image, ShadowFloor.x, ShadowFloor.y));
                TestContext.WriteLine($"光 {intensity}: 箱の影の中の床 {shadow[shadow.Count - 1]}");
            }
            Assert.That(Luma(shadow[0]), Is.GreaterThan(Luma(shadow[2]) + 0.03f), "影の中にも跳ね返った光が届く");
            Assert.That(Luma(shadow[1]), Is.InRange(Luma(shadow[2]), Luma(shadow[0]) * 0.8f), "光を弱めると跳ね返った光も弱まる");
            Assert.That(MaxDifference(shadow[3], shadow[0]), Is.LessThan(0.01f), "元の強さに戻すと元の明るさ");
        }

        [UnityTest] public IEnumerator RD18_発光の色を変えるとSetEmissiveでリアルタイムGIも変わる()
        {
            yield return LoadBaked();
            Camera camera = NewCamera();
            Texture2D green = null, dark = null;
            yield return Render(camera, image => green = image);
            controller.emission = Color.black;
            controller.ApplySettings();
            for (int i = 0; i < 10; i++) yield return null;
            yield return Render(camera, image => dark = image);

            Color withEmission = Top(green, NearEmitterFloor.x, NearEmitterFloor.y);
            Color without = Top(dark, NearEmitterFloor.x, NearEmitterFloor.y);
            TestContext.WriteLine($"発光する箱の横の床 緑 {withEmission} 黒 {without}");
            Assert.That(Green(withEmission), Is.GreaterThan(Green(without) + 0.03f), "発光を消すと床の緑も消える");
        }

        [UnityTest] public IEnumerator RD18_動く長い棒は1か所のプローブの光を全体で受ける()
        {
            yield return LoadBaked();
            Assert.That(controller.BarRenderer.lightProbeUsage, Is.EqualTo(LightProbeUsage.BlendProbes));
            Camera camera = NewCamera();
            Texture2D image = null;
            yield return Render(camera, result => image = result);
            Color rightFloor = Top(image, BarRightFloor.x, BarRightFloor.y, 0.08f), leftFloor = Top(image, BarLeftFloor.x, BarLeftFloor.y, 0.08f);
            Color rightBar = Top(image, BarRightTop.x, BarRightTop.y, 0.08f), leftBar = Top(image, BarLeftTop.x, BarLeftTop.y, 0.08f);
            TestContext.WriteLine($"床 右 {rightFloor} 左 {leftFloor} 棒 右 {rightBar} 左 {leftBar}");
            Assert.That(Green(rightFloor) - Green(leftFloor), Is.GreaterThan(0.03f), "床は発光する箱に近い右側だけ緑がかる");
            Assert.That(MaxDifference(rightBar, leftBar), Is.LessThan(0.01f), "棒は両端とも同じ光を受ける");
        }

        [UnityTest] public IEnumerator RD18_LODは距離で切り替わり切り替えの間は2つを点の間引きで混ぜる()
        {
            QualitySettings.lodBias = 1f;
            var scene = R18.Rendering18Scene.Create();
            var owned = new List<Object>(scene.OwnedResources);
            LODGroup group = scene.LodGroup;
            Assert.That(group.fadeMode, Is.EqualTo(LODFadeMode.CrossFade));
            Assert.That(group.lodCount, Is.EqualTo(2));
            Camera camera = NewCamera(false);

            var results = new Dictionary<float, (float red, float blue)>();
            foreach (float height in new[] { 0.9f, 0.6f, 0.3f, 0.1f })
            {
                yield return Measure(scene, camera, height, false, value => results[height] = value);
                TestContext.WriteLine($"画面の高さの {height:P0} に見える距離: 赤（LOD 0）{results[height].red:P0} 青（LOD 1）{results[height].blue:P0}");
            }
            Assert.That(results[0.9f].red, Is.GreaterThan(0.95f), "近いと LOD 0 だけ");
            Assert.That(results[0.9f].blue, Is.LessThan(0.02f));
            Assert.That(results[0.6f].red, Is.InRange(0.15f, 0.85f), "切り替えの幅の中では両方が混ざる");
            Assert.That(results[0.6f].blue, Is.InRange(0.15f, 0.85f));
            Assert.That(results[0.6f].red + results[0.6f].blue, Is.GreaterThan(0.95f), "2つの間引き方は互いの穴を埋める");
            Assert.That(results[0.3f].blue, Is.GreaterThan(0.95f), "遠いと LOD 1 だけ");
            Assert.That(results[0.3f].red, Is.LessThan(0.02f));
            Assert.That(results[0.1f].red + results[0.1f].blue, Is.LessThan(0.02f), "もっと遠いと描かない");

            // 切り替えをやめると、混ぜずにどちらか一方だけになります。
            scene.crossFade = false;
            scene.ApplySettings();
            (float red, float blue) hard = default;
            yield return Measure(scene, camera, 0.6f, false, value => hard = value);
            TestContext.WriteLine($"Cross Fade なし: 赤 {hard.red:P0} 青 {hard.blue:P0}");
            Assert.That(Mathf.Max(hard.red, hard.blue), Is.GreaterThan(0.95f));

            Object.Destroy(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, $"{resource} を片付けた");
        }

        // 画面に対して LOD Group が height の高さに見える距離へカメラを置き、真ん中の四角の中の赤と青の画素の割合を数えます。
        IEnumerator Measure(R18.Rendering18Scene scene, Camera camera, float height, bool urp, System.Action<(float, float)> done)
        {
            scene.useUrpLit = urp;
            scene.ApplySettings();
            LODGroup group = scene.LodGroup;
            float size = group.size * group.transform.lossyScale.x;
            float distance = size / (2f * Mathf.Tan(camera.fieldOfView * 0.5f * Mathf.Deg2Rad) * height);
            Vector3 center = group.transform.TransformPoint(group.localReferencePoint);
            camera.transform.SetPositionAndRotation(center - Vector3.forward * distance, Quaternion.identity);
            Texture2D image = null;
            yield return Render(camera, result => image = result);
            // 立方体の正面の、真ん中の 0.5 × 0.5 の四角です。
            Vector3 front = center - Vector3.forward * (R18.Rendering18Scene.LodCubeSize * 0.5f);
            Vector3 low = camera.WorldToViewportPoint(front - new Vector3(0.25f, 0.25f, 0f));
            Vector3 high = camera.WorldToViewportPoint(front + new Vector3(0.25f, 0.25f, 0f));
            int red = 0, blue = 0, total = 0;
            for (int y = Pixel(low.y); y <= Pixel(high.y); y++)
            {
                for (int x = Pixel(low.x); x <= Pixel(high.x); x++)
                {
                    Color c = image.GetPixel(x, y);
                    if (c.r > c.b + 0.08f) red++;
                    else if (c.b > c.r + 0.08f) blue++;
                    total++;
                }
            }
            done(((float)red / total, (float)blue / total));
        }

        [UnityTest] public IEnumerator RD18_自作シェーダーのリアルタイムGIとクロスフェードはURPのLitと近い()
        {
            yield return LoadBaked();
            Camera camera = NewCamera();
            Texture2D mine = null, urp = null;
            yield return Render(camera, image => mine = image);
            controller.useUrpLit = true;
            controller.ApplySettings();
            Assert.That(controller.FloorRenderer.sharedMaterial.shader.name, Is.EqualTo(R18.Rendering18Scene.UrpLitShaderName));
            yield return Render(camera, image => urp = image);
            float worst = 0f;
            foreach (Vector2 p in new[] { ShadowFloor, NearEmitterFloor, BarRightFloor, BarLeftFloor, BarRightTop, new Vector2(0f, -1f) })
            {
                Color a = Top(mine, p.x, p.y, 0.08f), b = Top(urp, p.x, p.y, 0.08f);
                TestContext.WriteLine($"{p}: 自作 {a} URP {b}");
                worst = Mathf.Max(worst, MaxDifference(a, b));
            }
            TestContext.WriteLine($"最大の差 {worst:F4}");
            Assert.That(worst, Is.LessThan(0.03f));

            // クロスフェードの割合も、URP の Lit とほぼ同じになります（間引く点の並びは違います）。
            QualitySettings.lodBias = 1f;
            Camera side = NewCamera(false);
            (float red, float blue) myFade = default, urpFade = default;
            yield return Measure(controller, side, 0.6f, false, value => myFade = value);
            yield return Measure(controller, side, 0.6f, true, value => urpFade = value);
            TestContext.WriteLine($"切り替えの途中 自作 赤 {myFade.red:P0} 青 {myFade.blue:P0} URP 赤 {urpFade.red:P0} 青 {urpFade.blue:P0}");
            Assert.That(Mathf.Abs(myFade.red - urpFade.red), Is.LessThan(0.15f));
        }
    }
}
