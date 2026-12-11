using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using Unity.Profiling;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R19 = CSharpLearn.Rendering.GPUInstancing;
using R19Editor = CSharpLearn.Rendering.GPUInstancing.Editor;

namespace UnityVerify
{
    // GPU インスタンシングのテストです。インスタンシングで描いた絵が、1つずつ描いた絵と同じになることを画素で確かめます。
    // 描いた回数は、Unity のプロファイラーの数（Draw Calls Count など）で数えます。
    public sealed class Rendering19Tests
    {
        const int Size = 256;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        bool previousBatching;
        float previousLodBias;

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            // テストの中で SRP Batcher を切り替えるので、元の値を覚えておき、最後に戻します。
            // URP は、パイプラインを作るときにアセットの値をここへ入れます（UniversalRenderPipeline のコンストラクター）。
            // まだ一度も描いておらずパイプラインがないときは、URP が入れるはずのアセットの値を元の値とします。
            previousBatching = RenderPipelineManager.currentPipeline != null
                ? GraphicsSettings.useScriptableRenderPipelineBatching
                : Pipeline.useSRPBatcher;
            previousLodBias = QualitySettings.lodBias;
        }

        [UnityTearDown] public IEnumerator TearDown()
        {
            foreach (var resource in resources)
            {
                if (resource != null) Object.Destroy(resource);
            }
            resources.Clear();
            yield return null;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatching;
            QualitySettings.lodBias = previousLodBias;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        static Shader MyShader => Shader.Find(R19.Rendering19Scene.ShaderName);

        Material NewMaterial(Color tint, bool instancing)
        {
            Material material = Track(R19.Rendering19Scene.NewMaterial(MyShader, "Rendering 19 test", tint));
            material.SetFloat("_Smoothness", 0.3f);
            material.enableInstancing = instancing;
            return material;
        }

        Camera NewCamera(Vector3 position, Quaternion rotation, float orthographicSize = 0f)
        {
            var camera = Track(new GameObject("Rendering 19 camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, rotation);
            camera.orthographic = orthographicSize > 0f;
            camera.orthographicSize = orthographicSize;
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 40f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;
            // 描くのは Render を呼んだときだけにします（数えるテストでは、自分で有効にします）。
            camera.enabled = false;
            return camera;
        }

        Light NewLight(Vector3 euler)
        {
            var light = Track(new GameObject("Rendering 19 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(euler);
            light.shadows = LightShadows.Hard;
            return light;
        }

        IEnumerator Render(Camera camera, System.Action<Texture2D> done)
        {
            for (int i = 0; i < 3; i++) yield return null;
            camera.Render();
            done(ReadBack(camera));
        }

        Texture2D ReadBack(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(Size, Size, TextureFormat.RGB24, false));
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        static float MaxDifference(Texture2D a, Texture2D b)
        {
            Color[] pa = a.GetPixels(), pb = b.GetPixels();
            float worst = 0f;
            for (int i = 0; i < pa.Length; i++)
            {
                worst = Mathf.Max(worst, Mathf.Abs(pa[i].r - pb[i].r), Mathf.Abs(pa[i].g - pb[i].g), Mathf.Abs(pa[i].b - pb[i].b));
            }
            return worst;
        }

        static Color Average(Texture2D image, Vector2 viewport, int half)
        {
            int cx = Mathf.RoundToInt(viewport.x * Size), cy = Mathf.RoundToInt(viewport.y * Size);
            Color sum = Color.clear;
            int count = 0;
            for (int y = cy - half; y <= cy + half; y++)
            {
                for (int x = cx - half; x <= cx + half; x++)
                {
                    sum += image.GetPixel(Mathf.Clamp(x, 0, Size - 1), Mathf.Clamp(y, 0, Size - 1));
                    count++;
                }
            }
            return sum / count;
        }

        static float Luma(Color c) => (c.r + c.g + c.b) / 3f;

        // 4 × 4 に並べた四角の、i 番目の色です。どの2つも、はっきり違う色にします。
        static Color GridColor(int i) => Color.HSVToRGB(i / 16f, 0.8f, 0.9f);

        static Vector3 GridPosition(int i) => new Vector3((i % 4 - 1.5f) * 1.25f, (i / 4 - 1.5f) * 1.25f, 0f);

        List<MeshRenderer> GridQuads(Material shared, bool propertyBlocks, bool separateMaterials)
        {
            var quads = new List<MeshRenderer>();
            var block = new MaterialPropertyBlock();
            for (int i = 0; i < 16; i++)
            {
                GameObject quad = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
                quad.transform.position = GridPosition(i);
                var quadRenderer = quad.GetComponent<MeshRenderer>();
                quadRenderer.sharedMaterial = separateMaterials ? NewMaterial(GridColor(i), false) : shared;
                if (propertyBlocks)
                {
                    block.SetColor(R19.Rendering19Scene.TintId, GridColor(i));
                    quadRenderer.SetPropertyBlock(block);
                }
                quads.Add(quadRenderer);
            }
            return quads;
        }

        void DestroyAll(List<MeshRenderer> renderers)
        {
            foreach (MeshRenderer r in renderers) Object.Destroy(r.gameObject);
        }

        // ---- 描いた回数を数える ------------------------------------------------------------------------

        readonly struct Counts
        {
            public readonly long drawCalls, batches, setPass;
            public Counts(long drawCalls, long batches, long setPass) { this.drawCalls = drawCalls; this.batches = batches; this.setPass = setPass; }
            public override string ToString() => $"Draw Calls {drawCalls}、Batches {batches}、SetPass {setPass}";
        }

        // カメラを毎フレーム描かせ、何フレームか待ってから、1フレームの数を読みます。
        static IEnumerator Count(Camera camera, System.Action<Counts> done)
        {
            using var drawCalls = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count");
            using var batches = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Batches Count");
            using var setPass = ProfilerRecorder.StartNew(ProfilerCategory.Render, "SetPass Calls Count");
            camera.enabled = true;
            for (int i = 0; i < 6; i++) yield return null;
            done(new Counts(drawCalls.LastValue, batches.LastValue, setPass.LastValue));
            camera.enabled = false;
        }

        // ---- テスト ----------------------------------------------------------------------------------------

        [UnityTest] public IEnumerator RD19_シェーダーはインスタンシングの版を持ちURPのアセットはSRPBatcherを使う()
        {
            Shader shader = MyShader;
            Assert.That(shader, Is.Not.Null);
            Assert.That(HasKeyword(shader, "INSTANCING_ON"), Is.True, "multi_compile_instancing の版");
            Assert.That(HasKeyword(shader, "DOTS_INSTANCING_ON"), Is.False, "自作シェーダーは DOTS インスタンシングの版を持たない");
            Shader lit = Shader.Find(R19.Rendering19Scene.UrpLitShaderName);
            Assert.That(HasKeyword(lit, "DOTS_INSTANCING_ON"), Is.True, "URP の Lit は GPU Resident Drawer 用の版を持つ");
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R19Editor.MyLightingShaderGUI).FullName));
            yield return null;
            TestContext.WriteLine($"useSRPBatcher {Pipeline.useSRPBatcher} useScriptableRenderPipelineBatching {GraphicsSettings.useScriptableRenderPipelineBatching} " +
                $"gpuResidentDrawerMode {Pipeline.gpuResidentDrawerMode}");
            Assert.That(Pipeline.useSRPBatcher, Is.True, "URP のアセットは SRP Batcher を使う");
            Assert.That(Pipeline.gpuResidentDrawerMode, Is.EqualTo(GPUResidentDrawerMode.Disabled), "検証用のアセットでは GPU Resident Drawer を使わない");
        }

        [UnityTest] public IEnumerator RD19_物ごとの色はインスタンシングでも1つずつ描いても同じに出る()
        {
            NewLight(new Vector3(20f, 15f, 0f));
            Camera camera = NewCamera(new Vector3(0f, 0f, -10f), Quaternion.identity, 2.8f);
            GraphicsSettings.useScriptableRenderPipelineBatching = false;

            // 1) 四角ごとに別のマテリアル（色は _Tint）。2) 1つのマテリアル＋MaterialPropertyBlock＋インスタンシング。
            // 3) 1つのマテリアル＋MaterialPropertyBlock、インスタンシングなし。
            List<MeshRenderer> quads = GridQuads(null, false, true);
            Texture2D separate = null;
            yield return Render(camera, image => separate = image);
            DestroyAll(quads);

            Material shared = NewMaterial(Color.white, true);
            quads = GridQuads(shared, true, false);
            Texture2D instanced = null;
            yield return Render(camera, image => instanced = image);
            Counts instancedCounts = default;
            yield return Count(camera, value => instancedCounts = value);

            shared.enableInstancing = false;
            Texture2D oneByOne = null;
            yield return Render(camera, image => oneByOne = image);
            Counts oneByOneCounts = default;
            yield return Count(camera, value => oneByOneCounts = value);

            TestContext.WriteLine($"別のマテリアルとの差 {MaxDifference(separate, instanced):F4}、インスタンシングなしとの差 {MaxDifference(oneByOne, instanced):F4}");
            TestContext.WriteLine($"16 枚 インスタンシング: {instancedCounts} / なし: {oneByOneCounts}");
            for (int i = 0; i < 16; i++)
            {
                Color pixel = Average(instanced, camera.WorldToViewportPoint(GridPosition(i)), 3);
                Color reference = Average(separate, camera.WorldToViewportPoint(GridPosition(i)), 3);
                TestContext.WriteLine($"{i}: 色 {GridColor(i)} 画素 {pixel} 別のマテリアル {reference}");
                Assert.That(Luma(pixel), Is.GreaterThan(0.1f), $"{i} 番目の四角が描かれている");
            }
            Assert.That(MaxDifference(separate, instanced), Is.LessThan(0.01f), "物ごとの色が、別のマテリアルで描いたのと同じ");
            Assert.That(MaxDifference(oneByOne, instanced), Is.LessThan(0.01f), "インスタンシングの有無で見た目が変わらない");
        }

        [UnityTest] public IEnumerator RD19_描く回数を1つずつとSRPBatcherとインスタンシングで比べる()
        {
            var scene = R19.Rendering19Scene.Create(1000);
            Track(scene.gameObject);
            var owned = new List<Object>(scene.OwnedResources);
            Camera camera = scene.ViewCamera;
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;
            camera.enabled = false;
            scene.castShadows = false;

            var cases = new (string name, bool srpBatcher, bool instancing, bool colors, R19.DrawMode mode)[]
            {
                ("SRP Batcher、色なし", true, false, false, R19.DrawMode.GameObjects),
                ("1つずつ、色なし", false, false, false, R19.DrawMode.GameObjects),
                ("インスタンシング、色なし", false, true, false, R19.DrawMode.GameObjects),
                ("SRP Batcher とインスタンシング、色なし", true, true, false, R19.DrawMode.GameObjects),
                ("SRP Batcher、MPB の色", true, false, true, R19.DrawMode.GameObjects),
                ("SRP Batcher とインスタンシング、MPB の色", true, true, true, R19.DrawMode.GameObjects),
                ("インスタンシング、MPB の色", false, true, true, R19.DrawMode.GameObjects),
                ("RenderMeshInstanced、色つき", false, true, true, R19.DrawMode.RenderMeshInstanced),
            };
            var results = new Dictionary<string, Counts>();
            foreach (var c in cases)
            {
                scene.srpBatcher = c.srpBatcher;
                scene.gpuInstancing = c.instancing;
                scene.randomColors = c.colors;
                scene.drawMode = c.mode;
                scene.ApplySettings();
                Counts counts = default;
                yield return Count(camera, value => counts = value);
                results[c.name] = counts;
                TestContext.WriteLine($"{c.name}: {counts}");
            }
            // 1つずつ描くと、球の数（1000）以上の回数になります。
            Assert.That(results["1つずつ、色なし"].drawCalls, Is.GreaterThanOrEqualTo(1000));
            // SRP Batcher は描く回数は減らしませんが、描く前の準備（SetPass）を少なく保ちます。
            Assert.That(results["SRP Batcher、色なし"].drawCalls, Is.GreaterThanOrEqualTo(1000));
            Assert.That(results["SRP Batcher、色なし"].setPass, Is.LessThan(50));
            // インスタンシングは、描く回数そのものを減らします。
            Assert.That(results["インスタンシング、色なし"].drawCalls, Is.LessThan(50));
            // 両方使えるときは SRP Batcher が先です。インスタンシングはオンでも使われません。
            Assert.That(results["SRP Batcher とインスタンシング、色なし"].drawCalls, Is.GreaterThanOrEqualTo(1000));
            // MaterialPropertyBlock を使った物は SRP Batcher から外れ、1つずつ準備し直します。
            Assert.That(results["SRP Batcher、MPB の色"].setPass, Is.GreaterThanOrEqualTo(1000));
            // 外れた物は、インスタンシングがオンならまとめて描かれます。
            Assert.That(results["SRP Batcher とインスタンシング、MPB の色"].drawCalls, Is.LessThan(50));
            Assert.That(results["インスタンシング、MPB の色"].drawCalls, Is.LessThan(50));
            Assert.That(results["RenderMeshInstanced、色つき"].drawCalls, Is.LessThan(50));

            Object.Destroy(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, $"{resource} を片付けた");
        }

        [UnityTest] public IEnumerator RD19_RenderMeshInstancedはゲームオブジェクトと同じ数と位置に描く()
        {
            var scene = R19.Rendering19Scene.Create(200);
            Track(scene.gameObject);
            scene.radius = 6f;
            scene.srpBatcher = false;
            scene.castShadows = true;
            scene.ApplySettings();
            Camera camera = scene.ViewCamera;
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;

            for (int i = 0; i < 4; i++) yield return null;
            Texture2D objects = ReadBack(camera);
            scene.drawMode = R19.DrawMode.RenderMeshInstanced;
            scene.ApplySettings();
            Assert.That(scene.SphereRenderers[0].enabled, Is.False, "ゲームオブジェクトの球は描かない");
            for (int i = 0; i < 4; i++) yield return null;
            Texture2D instanced = ReadBack(camera);

            float difference = MaxDifference(objects, instanced);
            int colored = 0;
            int matched = 0;
            for (int i = 0; i < scene.Matrices.Count; i++)
            {
                Vector3 viewport = camera.WorldToViewportPoint(scene.Matrices[i].GetPosition());
                if (viewport.z <= 0f || viewport.x < 0.02f || viewport.x > 0.98f || viewport.y < 0.02f || viewport.y > 0.98f) continue;
                colored++;
                if (Luma(Average(instanced, viewport, 0)) > 0.05f) matched++;
            }
            TestContext.WriteLine($"ゲームオブジェクトとの差 {difference:F4}、画面の中の球 {colored} 個のうち中心が描かれた {matched} 個");
            Assert.That(difference, Is.LessThan(0.02f), "RenderMeshInstanced でも、同じ場所に同じ色の球が描かれる");
            Assert.That(matched, Is.EqualTo(colored), "どの球の中心も描かれている");
        }

        [UnityTest] public IEnumerator RD19_影もインスタンスごとの位置に落ちる()
        {
            GraphicsSettings.useScriptableRenderPipelineBatching = false;
            NewLight(new Vector3(90f, 0f, 0f));
            // 真上から見下ろします。画面の右が +X、上が +Z。
            Camera camera = NewCamera(new Vector3(0f, 10f, 0f), Quaternion.Euler(90f, 0f, 0f), 3f);
            Material floorMaterial = NewMaterial(new Color(0.8f, 0.8f, 0.8f), false);
            GameObject floor = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            floor.transform.SetPositionAndRotation(Vector3.zero, Quaternion.Euler(90f, 0f, 0f));
            floor.transform.localScale = Vector3.one * 8f;
            floor.GetComponent<Renderer>().sharedMaterial = floorMaterial;

            // 影だけを落とす（画面には描かない）立方体を 3 × 3 に並べます。1つのマテリアルで、色は物ごとです。
            Material shared = NewMaterial(Color.white, true);
            var block = new MaterialPropertyBlock();
            var cubes = new List<Vector3>();
            for (int i = 0; i < 9; i++)
            {
                GameObject cube = Track(GameObject.CreatePrimitive(PrimitiveType.Cube));
                Vector3 position = new Vector3((i % 3 - 1) * 1.8f, 1.5f, (i / 3 - 1) * 1.8f);
                cube.transform.position = position;
                cube.transform.localScale = Vector3.one * 0.8f;
                var cubeRenderer = cube.GetComponent<Renderer>();
                cubeRenderer.sharedMaterial = shared;
                cubeRenderer.shadowCastingMode = ShadowCastingMode.ShadowsOnly;
                block.SetColor(R19.Rendering19Scene.TintId, GridColor(i));
                cubeRenderer.SetPropertyBlock(block);
                cubes.Add(position);
            }
            Texture2D instanced = null;
            yield return Render(camera, image => instanced = image);
            shared.enableInstancing = false;
            Texture2D oneByOne = null;
            yield return Render(camera, image => oneByOne = image);

            Color lit = Average(instanced, camera.WorldToViewportPoint(new Vector3(0.9f, 0f, 0.9f)), 2);
            TestContext.WriteLine($"影の間の床 {lit}、インスタンシングなしとの差 {MaxDifference(instanced, oneByOne):F4}");
            foreach (Vector3 position in cubes)
            {
                Color shadow = Average(instanced, camera.WorldToViewportPoint(new Vector3(position.x, 0f, position.z)), 2);
                Assert.That(Luma(shadow), Is.LessThan(Luma(lit) * 0.7f), $"{position} の真下に影が落ちる");
            }
            Assert.That(MaxDifference(instanced, oneByOne), Is.LessThan(0.01f), "影はインスタンシングの有無で変わらない");
        }

        [UnityTest] public IEnumerator RD19_LODの割合もインスタンスごとに読む()
        {
            QualitySettings.lodBias = 1f;
            GraphicsSettings.useScriptableRenderPipelineBatching = false;
            NewLight(new Vector3(20f, 15f, 0f));
            Camera camera = NewCamera(Vector3.zero, Quaternion.identity);
            Material shared = NewMaterial(Color.white, true);
            // LOD 0 は画面の高さの 20% まで。その手前の、0.5 の幅の間で消えながら点を間引きます。
            // 画面の高さの 30% に見える球は消える手前、50% に見える球はまだ大きく残っているはずです。
            // 割合が高さからどう決まるかは Unity の中の計算なので、ここでは「小さく見える方が少ない」ことと、
            // インスタンシングの有無で同じになることだけを確かめます（割合はログに出します）。
            var spheres = new (float height, float x)[] { (0.3f, -0.6f), (0.5f, 0.6f) };
            var centers = new List<Vector3>();
            foreach (var (height, x) in spheres)
            {
                float distance = 1f / (2f * Mathf.Tan(30f * Mathf.Deg2Rad) * height);
                Vector3 center = new Vector3(x, 0f, Mathf.Sqrt(distance * distance - x * x));
                var holder = Track(new GameObject("LOD sphere"));
                holder.transform.position = center;
                GameObject sphere = Track(GameObject.CreatePrimitive(PrimitiveType.Sphere));
                sphere.transform.SetParent(holder.transform, false);
                var sphereRenderer = sphere.GetComponent<Renderer>();
                sphereRenderer.sharedMaterial = shared;
                sphereRenderer.shadowCastingMode = ShadowCastingMode.Off;
                // 物ごとの色（赤）も入れて、消えかけの間も物ごとの色が読めるかを確かめます。
                var red = new MaterialPropertyBlock();
                red.SetColor(R19.Rendering19Scene.TintId, Color.red);
                sphereRenderer.SetPropertyBlock(red);
                var group = holder.AddComponent<LODGroup>();
                group.fadeMode = LODFadeMode.CrossFade;
                group.SetLODs(new[] { new LOD(0.2f, new Renderer[] { sphereRenderer }) { fadeTransitionWidth = 0.5f } });
                group.RecalculateBounds();
                centers.Add(center);
            }

            var coverage = new Dictionary<string, List<float>>();
            foreach (var (name, instancing, srpBatcher) in new[]
            {
                ("インスタンシング", true, false),
                ("1つずつ", false, false),
                ("SRP Batcher とインスタンシング", true, true),
            })
            {
                shared.enableInstancing = instancing;
                GraphicsSettings.useScriptableRenderPipelineBatching = srpBatcher;
                Texture2D image = null;
                yield return Render(camera, result => image = result);
                coverage[name] = new List<float>();
                Color drawnSum = Color.clear;
                int drawnCount = 0;
                foreach (Vector3 center in centers)
                {
                    Vector3 viewport = camera.WorldToViewportPoint(center);
                    int cx = Mathf.RoundToInt(viewport.x * Size), cy = Mathf.RoundToInt(viewport.y * Size);
                    int drawn = 0, total = 0;
                    for (int y = cy - 8; y < cy + 8; y++)
                    {
                        for (int x = cx - 8; x < cx + 8; x++)
                        {
                            Color pixel = image.GetPixel(x, y);
                            if (Luma(pixel) > 0.05f)
                            {
                                drawn++;
                                drawnSum += pixel;
                                drawnCount++;
                            }
                            total++;
                        }
                    }
                    coverage[name].Add((float)drawn / total);
                }
                Color drawnAverage = drawnSum / Mathf.Max(1, drawnCount);
                TestContext.WriteLine($"{name}: 描いた点の割合 {coverage[name][0]:P0}・{coverage[name][1]:P0}、描いた点の色の平均 {drawnAverage}");
                Assert.That(drawnAverage.r, Is.GreaterThan(drawnAverage.g + 0.3f), $"{name}: 消えかけの間も物ごとの色（赤）");
            }
            List<float> instanced = coverage["インスタンシング"];
            Assert.That(instanced[0], Is.GreaterThan(0.05f).And.LessThan(0.95f), "30% に見える球は一部の点だけ描く");
            Assert.That(instanced[1], Is.GreaterThan(0.05f).And.LessThan(0.95f), "50% に見える球も一部の点だけ描く");
            Assert.That(instanced[0], Is.LessThan(instanced[1] - 0.1f), "小さく見える球ほど点が少ない");
            foreach (var other in new[] { "1つずつ", "SRP Batcher とインスタンシング" })
            {
                for (int i = 0; i < 2; i++) Assert.That(coverage[other][i], Is.EqualTo(instanced[i]).Within(0.02f), $"{other} でも同じ割合");
            }
        }
    }
}
