using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using R17 = CSharpLearn.Rendering.MixedLighting;
using R17Editor = CSharpLearn.Rendering.MixedLighting.Editor;

namespace UnityVerify
{
    // 焼いた3つのシーン（Baked Indirect・Shadowmask・Subtractive）は UnityVerify.Setup が毎回作ります。
    public sealed class Rendering17Tests
    {
        const int Size = 512;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        ShadowmaskMode previousShadowmaskMode;
        float previousShadowDistance;
        Scene previousActive;
        Scene baked;
        R17.Rendering17Scene controller;

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousShadowmaskMode = QualitySettings.shadowmaskMode;
            previousShadowDistance = Pipeline.shadowDistance;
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
                Assert.That(LightmapSettings.lightmaps, Is.Empty, "焼いたシーンを閉じるとライトマップも外れる");
            }
            baked = default;
            controller = null;
            // 場面のコンポーネントが元に戻すことは別のテストで確かめます。ここでは念のため必ず戻します。
            Assert.That(QualitySettings.shadowmaskMode, Is.EqualTo(previousShadowmaskMode), "影マスクの方式を戻した");
            Assert.That(Pipeline.shadowDistance, Is.EqualTo(previousShadowDistance), "影の距離を戻した");
            QualitySettings.shadowmaskMode = previousShadowmaskMode;
            Pipeline.shadowDistance = previousShadowDistance;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        IEnumerator LoadBaked(MixedLightingMode mode)
        {
            string path = RenderingBakedScenes.MixedLighting(mode);
            previousActive = SceneManager.GetActiveScene();
            yield return SceneManager.LoadSceneAsync(path, LoadSceneMode.Additive);
            baked = SceneManager.GetSceneByPath(path);
            Assert.That(baked.isLoaded, Is.True, "焼いたシーンを読み込めた");
            SceneManager.SetActiveScene(baked);
            LightProbes.Tetrahedralize();
            foreach (GameObject root in baked.GetRootGameObjects())
            {
                foreach (Camera camera in root.GetComponentsInChildren<Camera>()) camera.enabled = false;
                if (controller == null) controller = root.GetComponentInChildren<R17.Rendering17Scene>();
            }
            Assert.That(controller, Is.Not.Null, "場面のコンポーネント");
            Assert.That(controller.BakedMode, Is.EqualTo(mode));
            yield return null;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        static Color Shaded(Color c) => IsLinear ? c.linear : c;

        // 場面のカメラと同じ位置と向きの、透視投影のカメラです。
        Camera NewCamera()
        {
            var camera = Track(new GameObject("Rendering 17 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(R17.Rendering17Scene.CameraPosition, Quaternion.Euler(R17.Rendering17Scene.CameraEuler));
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 0.3f;
            camera.farClipPlane = 60f;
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

        // 床の上の点を画面に写し、その周りの 5 × 5 画素の平均を取ります。
        static Color Sample(Texture2D image, Camera camera, Vector3 world)
        {
            Vector3 viewport = camera.WorldToViewportPoint(world);
            int cx = Mathf.RoundToInt(viewport.x * Size), cy = Mathf.RoundToInt(viewport.y * Size);
            Color sum = Color.clear;
            int count = 0;
            for (int y = cy - 2; y <= cy + 2; y++)
            {
                for (int x = cx - 2; x <= cx + 2; x++)
                {
                    sum += Shaded(image.GetPixel(Mathf.Clamp(x, 0, Size - 1), Mathf.Clamp(y, 0, Size - 1)));
                    count++;
                }
            }
            return sum / count;
        }

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        static float MaxDifference(Color a, Color b) => Mathf.Max(Mathf.Abs(a.r - b.r), Mathf.Max(Mathf.Abs(a.g - b.g), Mathf.Abs(a.b - b.b)));

        // 柱の影は柱の右（+X）へ約 1.7 m 伸びます。影の中と、同じ奥行きの日なたの点です。
        static readonly Vector3 NearShadow = new Vector3(-0.6f, 0f, 0f);
        static readonly Vector3 NearLit = new Vector3(3.2f, 0f, -1f);
        static readonly Vector3 FarShadow = new Vector3(-0.6f, 0f, 16f);
        static readonly Vector3 FarLit = new Vector3(2.5f, 0f, 16f);
        // 動く球の影の中の点です。
        static readonly Vector3 SphereShadow = new Vector3(2.15f, 0f, 0.5f);

        struct Shot
        {
            public Color nearShadow, nearLit, farShadow, farLit, sphereShadow;
            public float NearRatio => Luma(nearShadow) / Luma(nearLit);
            public float FarRatio => Luma(farShadow) / Luma(farLit);
            public override string ToString() =>
                $"手前 影 {nearShadow} 日なた {nearLit}（比 {NearRatio:F3}）奥 影 {farShadow} 日なた {farLit}（比 {FarRatio:F3}）球の影 {sphereShadow}";
        }

        IEnumerator Capture(System.Action<Shot> done)
        {
            Camera camera = NewCamera();
            Texture2D image = null;
            yield return Render(camera, result => image = result);
            done(new Shot
            {
                nearShadow = Sample(image, camera, NearShadow),
                nearLit = Sample(image, camera, NearLit),
                farShadow = Sample(image, camera, FarShadow),
                farLit = Sample(image, camera, FarLit),
                sphereShadow = Sample(image, camera, SphereShadow),
            });
        }

        // ---- テスト ----------------------------------------------------------------------------------------

        [UnityTest] public IEnumerator RD17_シェーダーは影を混ぜるキーワードを持ち光源はMixedで焼かれる()
        {
            Shader shader = Shader.Find(R17.Rendering17Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            foreach (string keyword in new[] { "LIGHTMAP_ON", "LIGHTMAP_SHADOW_MIXING", "SHADOWS_SHADOWMASK", "_MAIN_LIGHT_SHADOWS" })
            {
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            }
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R17Editor.MyLightingShaderGUI).FullName));

            yield return LoadBaked(MixedLightingMode.Shadowmask);
            LightBakingOutput output = controller.MainLight.bakingOutput;
            TestContext.WriteLine($"Shadowmask: {output.lightmapBakeType} {output.mixedLightingMode} 影マスクの番号 {output.occlusionMaskChannel}");
            Assert.That(output.isBaked, Is.True);
            Assert.That(output.lightmapBakeType, Is.EqualTo(LightmapBakeType.Mixed));
            Assert.That(output.mixedLightingMode, Is.EqualTo(MixedLightingMode.Shadowmask));
            Assert.That(output.occlusionMaskChannel, Is.InRange(0, 3), "影マスクの 4 つの色のどれか 1 つを使う");
            Assert.That(LightmapSettings.lightmaps[0].shadowMask, Is.Not.Null, "影マスクの画像も焼いた");
            Assert.That(controller.FloorRenderer.lightmapIndex, Is.GreaterThanOrEqualTo(0));
            Assert.That(controller.SphereRenderer.lightmapIndex, Is.LessThan(0));
        }

        [UnityTest] public IEnumerator RD17_BakedIndirectでは影の距離の外の影が消える()
        {
            yield return LoadBaked(MixedLightingMode.IndirectOnly);
            Assert.That(controller.MainLight.bakingOutput.mixedLightingMode, Is.EqualTo(MixedLightingMode.IndirectOnly));
            Assert.That(LightmapSettings.lightmaps[0].shadowMask, Is.Null, "影マスクは焼かない");
            Shot shot = default;
            yield return Capture(result => shot = result);
            TestContext.WriteLine(shot.ToString());
            Assert.That(Pipeline.shadowDistance, Is.EqualTo(R17.Rendering17Scene.DefaultShadowDistance));
            Assert.That(shot.NearRatio, Is.LessThan(0.6f), "影の距離の内側には実行中の影がある");
            Assert.That(shot.FarRatio, Is.GreaterThan(0.9f), "影の距離の外側では柱の影が消える");
        }

        [UnityTest] public IEnumerator RD17_ShadowmaskとDistanceShadowmaskでは遠くの影が焼いた影で残る()
        {
            yield return LoadBaked(MixedLightingMode.Shadowmask);
            foreach (bool distance in new[] { false, true })
            {
                controller.distanceShadowmask = distance;
                controller.ApplySettings();
                Assert.That(QualitySettings.shadowmaskMode,
                    Is.EqualTo(distance ? ShadowmaskMode.DistanceShadowmask : ShadowmaskMode.Shadowmask));
                Shot shot = default;
                yield return Capture(result => shot = result);
                TestContext.WriteLine($"{QualitySettings.shadowmaskMode}: {shot}");
                Assert.That(shot.NearRatio, Is.LessThan(0.6f), $"{QualitySettings.shadowmaskMode} の手前の影");
                Assert.That(shot.FarRatio, Is.LessThan(0.6f), $"{QualitySettings.shadowmaskMode} の奥の影は影マスクから");
                Assert.That(Luma(shot.sphereShadow) / Luma(shot.nearLit), Is.LessThan(0.6f), "動く球の影は実行中の影");
            }
        }

        [UnityTest] public IEnumerator RD17_Subtractiveでは動く物の影が設定した影の色になる()
        {
            yield return LoadBaked(MixedLightingMode.Subtractive);
            Assert.That(controller.MainLight.bakingOutput.mixedLightingMode, Is.EqualTo(MixedLightingMode.Subtractive));
            Assert.That(RenderSettings.subtractiveShadowColor, Is.EqualTo(R17.Rendering17Scene.SubtractiveShadowColor));
            Shot shot = default;
            yield return Capture(result => shot = result);
            // 床の拡散の色は、反射しない分（金属度 0 なら 1 − 0.04 = 0.96）× 床の色です。
            // 影の中は「焼いた光 − 主光源の光」が影の色より暗いので、影の色で止まります。
            Color floor = Shaded(new Color(0.75f, 0.75f, 0.75f));
            Color shadowColor = Shaded(R17.Rendering17Scene.SubtractiveShadowColor);
            var expected = new Color(0.96f * floor.r * shadowColor.r, 0.96f * floor.g * shadowColor.g, 0.96f * floor.b * shadowColor.b);
            TestContext.WriteLine($"{shot} 予想した球の影 {expected}");
            Assert.That(MaxDifference(shot.sphereShadow, expected), Is.LessThan(0.04f), "動く球の影の色");
            Assert.That(shot.FarRatio, Is.LessThan(0.6f), "柱の影は焼いてある");
        }

        [UnityTest] public IEnumerator RD17_自作シェーダーはURPのLitと同じように光と影を混ぜる()
        {
            float worst = 0f;
            foreach (MixedLightingMode mode in R17Editor.MixedLightingSceneBuilder.Modes)
            {
                yield return LoadBaked(mode);
                Shot mine = default, urp = default;
                yield return Capture(result => mine = result);
                controller.useUrpLit = true;
                controller.ApplySettings();
                Assert.That(controller.FloorRenderer.sharedMaterial.shader.name, Is.EqualTo(R17.Rendering17Scene.UrpLitShaderName));
                yield return Capture(result => urp = result);
                float difference = Mathf.Max(
                    Mathf.Max(MaxDifference(mine.nearShadow, urp.nearShadow), MaxDifference(mine.nearLit, urp.nearLit)),
                    Mathf.Max(Mathf.Max(MaxDifference(mine.farShadow, urp.farShadow), MaxDifference(mine.farLit, urp.farLit)),
                        MaxDifference(mine.sphereShadow, urp.sphereShadow)));
                TestContext.WriteLine($"{mode}: 自作 {mine}\n  URP {urp}\n  最大の差 {difference:F4}");
                worst = Mathf.Max(worst, difference);

                SceneManager.SetActiveScene(previousActive);
                yield return SceneManager.UnloadSceneAsync(baked);
                LightProbes.Tetrahedralize();
                baked = default;
                controller = null;
                yield return null;
            }
            Assert.That(worst, Is.LessThan(0.03f));
        }

        [UnityTest] public IEnumerator RD17_場面のコンポーネントは影の距離と影マスクの方式を元に戻す()
        {
            QualitySettings.shadowmaskMode = ShadowmaskMode.Shadowmask;
            float original = Pipeline.shadowDistance;
            var scene = R17.Rendering17Scene.Create();
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(scene.StaticRenderers, Has.Count.EqualTo(3), "床と柱2本");
            scene.distanceShadowmask = true;
            scene.shadowDistance = 5f;
            scene.ApplySettings();
            Assert.That(QualitySettings.shadowmaskMode, Is.EqualTo(ShadowmaskMode.DistanceShadowmask));
            Assert.That(Pipeline.shadowDistance, Is.EqualTo(5f));
            yield return null;
            Object.Destroy(scene.gameObject);
            yield return null;
            Assert.That(QualitySettings.shadowmaskMode, Is.EqualTo(ShadowmaskMode.Shadowmask), "影マスクの方式を戻した");
            Assert.That(Pipeline.shadowDistance, Is.EqualTo(original), "影の距離を戻した");
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, $"{resource} を片付けた");
            QualitySettings.shadowmaskMode = previousShadowmaskMode;
        }
    }
}
