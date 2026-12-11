using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using R16 = CSharpLearn.Rendering.StaticLighting;
using R16Editor = CSharpLearn.Rendering.StaticLighting.Editor;

namespace UnityVerify
{
    // 焼いたシーンは UnityVerify.Setup が毎回作ります（RenderingBakedScenes）。テストでは読み込むだけです。
    public sealed class Rendering16Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Scene previousActive;
        Scene baked;
        R16.Rendering16Scene controller;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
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
                // 焼いた光を読み込んだまま次のテストへ進まないことを確かめます。
                Assert.That(LightmapSettings.lightmaps, Is.Empty, "焼いたシーンを閉じるとライトマップも外れる");
            }
            baked = default;
            controller = null;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        // ---- 焼いたシーン ----------------------------------------------------------------------------------

        IEnumerator LoadBaked()
        {
            previousActive = SceneManager.GetActiveScene();
            yield return SceneManager.LoadSceneAsync(RenderingBakedScenes.StaticLighting, LoadSceneMode.Additive);
            baked = SceneManager.GetSceneByPath(RenderingBakedScenes.StaticLighting);
            Assert.That(baked.isLoaded, Is.True, "焼いたシーンを読み込めた");
            // 環境光などのシーンの設定は、アクティブなシーンのものが使われます。
            SceneManager.SetActiveScene(baked);
            // 追加で読み込んだシーンのライトプローブは、四面体を組み直してから使えます。
            LightProbes.Tetrahedralize();
            foreach (GameObject root in baked.GetRootGameObjects())
            {
                foreach (Camera camera in root.GetComponentsInChildren<Camera>()) camera.enabled = false;
                if (controller == null) controller = root.GetComponentInChildren<R16.Rendering16Scene>();
            }
            Assert.That(controller, Is.Not.Null, "場面のコンポーネント");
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

        // 真上から見下ろす正射影のカメラです。画面の右が +X、上が +Z、一辺 10。
        Camera NewCamera()
        {
            var camera = Track(new GameObject("Rendering 16 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(new Vector3(0f, 10f, 0f), Quaternion.Euler(90f, 0f, 0f));
            camera.orthographic = true;
            camera.orthographicSize = 5f;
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

        IEnumerator Render(Camera camera, System.Action<Texture2D> done)
        {
            for (int i = 0; i < 4; i++) yield return null;
            camera.Render();
            done(Read(camera));
        }

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        static Color Average(Texture2D image, float x, float z, float half = 0.15f)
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

        static float MaxDifference(Color a, Color b) => Mathf.Max(Mathf.Abs(a.r - b.r), Mathf.Max(Mathf.Abs(a.g - b.g), Mathf.Abs(a.b - b.b)));

        // 床の、日なたと箱の影の中の点です。
        static readonly Vector2 LitFloor = new Vector2(0f, -1.5f);
        static readonly Vector2 ShadowFloor = new Vector2(-2.45f, 1f);
        static readonly Vector2 NearWall = new Vector2(3f, 2.3f);
        static readonly Vector2 FarFromWall = new Vector2(3f, -1f);
        static readonly Vector2 NearEmitter = new Vector2(-3.8f, -3.2f);
        static readonly Vector2 FarFromEmitter = new Vector2(-1f, -3.2f);

        static Color At(Texture2D image, Vector2 p) => Average(image, p.x, p.y);

        // ---- テスト ----------------------------------------------------------------------------------------

        [Test] public void RD16_シェーダーはライトマップのキーワードとMetaパスを持つ()
        {
            Shader shader = Shader.Find(R16.Rendering16Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            foreach (string keyword in new[] { "LIGHTMAP_ON", "DIRLIGHTMAP_COMBINED" })
            {
                Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            }
            var material = Track(new Material(shader));
            Assert.That(material.FindPass("Meta"), Is.GreaterThanOrEqualTo(0), "Meta パス");
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R16Editor.MyLightingShaderGUI).FullName));

            // 発光の色が黒くても「焼かなくてよい」の印は付けず、Baked の印だけを残します。
            R16.StaticLightingKeywords.SetEmissionGI(material,
                MaterialGlobalIlluminationFlags.BakedEmissive | MaterialGlobalIlluminationFlags.EmissiveIsBlack);
            Assert.That(material.globalIlluminationFlags, Is.EqualTo(MaterialGlobalIlluminationFlags.BakedEmissive));
        }

        [UnityTest] public IEnumerator RD16_焼いた光は光源を消しても残り箱の影も焼き込まれる()
        {
            yield return LoadBaked();
            Assert.That(LightmapSettings.lightmaps, Has.Length.GreaterThanOrEqualTo(1));
            Assert.That(controller.FloorRenderer.lightmapIndex, Is.GreaterThanOrEqualTo(0), "床はライトマップを持つ");
            Assert.That(controller.SphereRenderer.lightmapIndex, Is.LessThan(0), "動く球はライトマップを持たない");
            LightBakingOutput output = controller.BakedLight.bakingOutput;
            Assert.That(output.isBaked, Is.True);
            Assert.That(output.lightmapBakeType, Is.EqualTo(LightmapBakeType.Baked));

            Camera camera = NewCamera();
            Texture2D on = null, off = null;
            yield return Render(camera, image => on = image);
            controller.lightEnabled = false;
            controller.ApplySettings();
            yield return Render(camera, image => off = image);

            Color lit = At(on, LitFloor), shadow = At(on, ShadowFloor), litOff = At(off, LitFloor);
            TestContext.WriteLine($"日なた {lit} 影 {shadow} 光源を消した日なた {litOff}");
            Assert.That(Luma(lit), Is.GreaterThan(Luma(shadow) * 1.6f), "箱の影が焼き込まれている");
            Assert.That(MaxDifference(lit, litOff), Is.LessThan(0.01f), "光源を消しても焼いた光は変わらない");
            Assert.That(Luma(litOff), Is.GreaterThan(0.3f), "光源を消しても明るい");
        }

        [UnityTest] public IEnumerator RD16_自作シェーダーのライトマップの明るさはURPのLitと近い()
        {
            yield return LoadBaked();
            Camera camera = NewCamera();
            Texture2D mine = null, urp = null;
            yield return Render(camera, image => mine = image);
            controller.useUrpLit = true;
            controller.ApplySettings();
            Assert.That(controller.FloorRenderer.sharedMaterial.shader.name, Is.EqualTo(R16.Rendering16Scene.UrpLitShaderName));
            yield return Render(camera, image => urp = image);

            float worst = 0f;
            foreach (Vector2 p in new[] { LitFloor, ShadowFloor, NearWall, NearEmitter, new Vector2(2.5f, -3f),
                new Vector2(R16.Rendering16Scene.ShadowProbePosition.x, R16.Rendering16Scene.ShadowProbePosition.z) })
            {
                Color a = At(mine, p), b = At(urp, p);
                TestContext.WriteLine($"{p}: 自作 {a} URP {b}");
                worst = Mathf.Max(worst, MaxDifference(a, b));
            }
            TestContext.WriteLine($"最大の差 {worst:F4}");
            Assert.That(worst, Is.LessThan(0.03f));
        }

        [UnityTest] public IEnumerator RD16_Metaパスで答えた色と発光が跳ね返る光に入る()
        {
            yield return LoadBaked();
            Camera camera = NewCamera();
            Texture2D image = null;
            yield return Render(camera, result => image = result);

            Color nearWall = At(image, NearWall), farWall = At(image, FarFromWall);
            Color nearEmitter = At(image, NearEmitter), farEmitter = At(image, FarFromEmitter);
            TestContext.WriteLine($"赤い壁の前 {nearWall} 離れた床 {farWall} 緑の箱の近く {nearEmitter} 離れた床 {farEmitter}");
            // 床は灰色です。赤い壁で跳ね返った光が混ざると、赤が緑より強くなります。
            Assert.That(nearWall.r - nearWall.g, Is.GreaterThan(farWall.r - farWall.g + 0.02f), "赤い壁の色が床に映る");
            // 発光は直接の光がない場所でも床を照らし、緑に色づけます。
            Assert.That(nearEmitter.g - nearEmitter.r, Is.GreaterThan(farEmitter.g - farEmitter.r + 0.02f), "発光が床を照らす");
        }

        [UnityTest] public IEnumerator RD16_動く球はライトプローブの光で影と日なたの明るさが変わる()
        {
            yield return LoadBaked();
            Assert.That(LightmapSettings.lightProbes, Is.Not.Null);
            Assert.That(LightmapSettings.lightProbes.count, Is.EqualTo(R16.Rendering16Scene.ProbePositions().Count));
            Camera camera = NewCamera();
            Vector3 shadowPosition = R16.Rendering16Scene.ShadowProbePosition, litPosition = R16.Rendering16Scene.LitProbePosition;

            Texture2D inShadow = null, inLight = null;
            controller.sphereInShadow = true;
            controller.ApplySettings();
            yield return Render(camera, image => inShadow = image);
            controller.sphereInShadow = false;
            controller.ApplySettings();
            yield return Render(camera, image => inLight = image);

            Color shadowTop = Average(inShadow, shadowPosition.x, shadowPosition.z, 0.08f);
            Color litTop = Average(inLight, litPosition.x, litPosition.z, 0.08f);
            TestContext.WriteLine($"影の中の球の上 {shadowTop} 日なたの球の上 {litTop}");
            Assert.That(Luma(litTop), Is.GreaterThan(Luma(shadowTop) * 1.5f));

            // プローブの値そのものも、日なたのほうが明るいことを確かめます。
            LightProbes.GetInterpolatedProbe(shadowPosition, null, out SphericalHarmonicsL2 shadowProbe);
            LightProbes.GetInterpolatedProbe(litPosition, null, out SphericalHarmonicsL2 litProbe);
            var up = new[] { Vector3.up };
            var shadowColor = new Color[1];
            var litColor = new Color[1];
            shadowProbe.Evaluate(up, shadowColor);
            litProbe.Evaluate(up, litColor);
            TestContext.WriteLine($"プローブ 影 {shadowColor[0]} 日なた {litColor[0]}");
            Assert.That(Luma(litColor[0]), Is.GreaterThan(Luma(shadowColor[0]) * 1.5f));
        }

        [UnityTest] public IEnumerator RD16_方向つきのライトマップは法線マップのでこぼこを残す()
        {
            yield return LoadBaked();
            Assert.That(LightmapSettings.lightmapsMode, Is.EqualTo(LightmapsMode.CombinedDirectional));
            Assert.That(LightmapSettings.lightmaps[0].lightmapDir, Is.Not.Null, "向きの画像");
            Camera camera = NewCamera();
            Texture2D directional = null, flat = null;
            yield return Render(camera, image => directional = image);
            controller.directionalLightmaps = false;
            controller.ApplySettings();
            Assert.That(LightmapSettings.lightmaps[0].lightmapDir, Is.Null, "向きの画像を外した");
            yield return Render(camera, image => flat = image);

            float withDirection = Spread(directional), without = Spread(flat);
            TestContext.WriteLine($"タイルの明るさのばらつき 方向つき {withDirection:F4} 方向なし {without:F4}");
            Assert.That(withDirection, Is.GreaterThan(0.03f), "でこぼこの陰影が出る");
            Assert.That(without, Is.LessThan(withDirection * 0.35f), "向きの画像がないと陰影が消える");

            // 片付けると、向きの画像を元に戻します。
            controller.directionalLightmaps = true;
            controller.ApplySettings();
            Assert.That(LightmapSettings.lightmapsMode, Is.EqualTo(LightmapsMode.CombinedDirectional));
            Assert.That(LightmapSettings.lightmaps[0].lightmapDir, Is.Not.Null);
        }

        // タイルの中心の線（X = 2.5）に沿った明るさの標準偏差です。波は奥行き（Z）の向きに並びます。
        static float Spread(Texture2D image)
        {
            Vector3 center = R16.Rendering16Scene.TilePosition;
            var values = new List<float>();
            for (float z = center.z - 0.9f; z <= center.z + 0.9f; z += 0.04f)
            {
                values.Add(Luma(Average(image, center.x, z, 0.02f)));
            }
            float mean = 0f;
            foreach (float v in values) mean += v;
            mean /= values.Count;
            float variance = 0f;
            foreach (float v in values) variance += (v - mean) * (v - mean);
            return Mathf.Sqrt(variance / values.Count);
        }

        [UnityTest] public IEnumerator RD16_焼かずに置いても同じ物を並べ破棄すると作った物を片付ける()
        {
            var scene = R16.Rendering16Scene.Create();
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(scene.StaticRenderers, Has.Count.EqualTo(5), "床・箱・壁・発光する箱・でこぼこのタイル");
            Assert.That(scene.MyMaterials, Has.Count.EqualTo(6));
            Assert.That(scene.UrpMaterials, Has.Count.EqualTo(6));
            Assert.That(scene.SphereRenderer.lightProbeUsage, Is.EqualTo(LightProbeUsage.BlendProbes));
            var box = new Bounds(R16.Rendering16Scene.BoxPosition, R16.Rendering16Scene.BoxSize);
            foreach (Vector3 position in R16.Rendering16Scene.ProbePositions())
            {
                Assert.That(box.Contains(position), Is.False, $"プローブ {position} は箱の外");
            }
            Assert.That(scene.MyMaterials[3].globalIlluminationFlags, Is.EqualTo(MaterialGlobalIlluminationFlags.BakedEmissive),
                "発光する箱の色は焼いた光に入る");
            yield return null;
            Object.Destroy(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, $"{resource} を片付けた");
        }
    }
}
