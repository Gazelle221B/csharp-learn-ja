using System.Collections;
using System.Reflection;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using Graph02 = CatlikeBasics.BuildingAGraph.Graph;
using Graph03 = CatlikeBasics.MathematicalSurfaces.Graph;
using Graph04 = CatlikeBasics.MeasuringPerformance.Graph;
using Graph05 = CatlikeBasics.ComputeShaders.GPUGraph;
using Functions03 = CatlikeBasics.MathematicalSurfaces.FunctionLibrary;
using Functions04 = CatlikeBasics.MeasuringPerformance.FunctionLibrary;
using Functions05 = CatlikeBasics.ComputeShaders.FunctionLibrary;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        [UnityTest]
        public IEnumerator 第02章_波の点群が描画され右ほど赤く上ほど緑になる()
        {
            Camera camera = CreateCamera(new Vector3(0f, 0f, -5f), Vector3.zero, 1.4f);
            CreateLight(Vector3.zero);
            Transform prefab = CreateGraphPrefab("Graph/Point URP");
            CreateCpuGraph<Graph02>(prefab, 40);
            yield return WaitForRendering();
            Color32[] pixels = Capture(camera, "02-graph-colors.png");
            AssertRendered(pixels);
            AssertGraphColorTrends(pixels);
        }

        [UnityTest]
        public IEnumerator 第03章_三次元曲面が位置に応じた色で描画される()
        {
            Camera camera = CreateCamera(new Vector3(0f, 0f, -5f), Vector3.zero, 1.4f);
            CreateLight(Vector3.zero);
            Transform prefab = CreateGraphPrefab("Graph/Point URP 3D");
            Graph03 graph = CreateCpuGraph<Graph03>(prefab, 32);
            SetField(graph, "function", Functions03.FunctionName.Sphere);
            yield return WaitForRendering();
            Color32[] pixels = Capture(camera, "03-sphere-colors.png");
            AssertRendered(pixels);
            AssertGraphColorTrends(pixels);
        }

        [UnityTest]
        public IEnumerator 第04章_関数の遷移後も曲面が描画される()
        {
            Camera camera = CreateCamera(new Vector3(0f, 0f, -5f), Vector3.zero, 1.4f);
            CreateLight(Vector3.zero);
            Transform prefab = CreateGraphPrefab("Graph/Point URP 3D");
            Graph04 graph = CreateCpuGraph<Graph04>(prefab, 30);
            SetField(graph, "functionDuration", 10000f);
            SetField(graph, "transitionDuration", 0.01f);
            yield return WaitForRendering();
            AssertRendered(Capture(camera, "04-before-transition.png"));
            SetField(graph, "duration", 10000f);
            yield return null;
            SetField(graph, "duration", 0.01f);
            yield return WaitForRendering();
            Assert.That(ReadGraphField<Functions04.FunctionName>(graph, "function"),
                Is.EqualTo(Functions04.FunctionName.MultiWave), "Cycle で Wave から MultiWave に進むこと");
            Assert.That(ReadGraphField<bool>(graph, "transitioning"), Is.False, "関数の遷移が完了すること");
            Color32[] pixels = Capture(camera, "04-after-transition.png");
            AssertRendered(pixels);
            AssertGraphColorTrends(pixels);
        }

        [UnityTest]
        public IEnumerator 第05章_WaveのGPU描画がCPU版と一致する()
        {
            yield return CompareCpuAndGpuGraph(Functions03.FunctionName.Wave);
        }

        [UnityTest]
        public IEnumerator 第05章_MultiWaveのGPU描画がCPU版と一致する()
        {
            yield return CompareCpuAndGpuGraph(Functions03.FunctionName.MultiWave);
        }

        [UnityTest]
        public IEnumerator 第05章_RippleのGPU描画がCPU版と一致する()
        {
            yield return CompareCpuAndGpuGraph(Functions03.FunctionName.Ripple);
        }

        [UnityTest]
        public IEnumerator 第05章_SphereのGPU描画が細かくした係数の位置と一致する()
        {
            yield return CompareCpuAndGpuGraph(Functions03.FunctionName.Sphere);
        }

        [UnityTest]
        public IEnumerator 第05章_TorusのGPU描画が細かくした係数の位置と一致する()
        {
            yield return CompareCpuAndGpuGraph(Functions03.FunctionName.Torus);
        }

        IEnumerator CompareCpuAndGpuGraph(Functions03.FunctionName function)
        {
            Assert.That(SystemInfo.supportsComputeShaders, Is.True, "GPU が Compute Shader に対応すること");
            Assert.That(SystemInfo.supportsInstancing, Is.True, "GPU がインスタンシングに対応すること");
            // 8 の倍数にせず、Dispatch の端数処理も通す。
            const int resolution = 30;
            Camera cpuCamera = CreateCamera(new Vector3(0f, 2.8f, -4f), Vector3.zero, 1.6f);
            Camera gpuCamera = CreateCamera(cpuCamera.transform.position, Vector3.zero, 1.6f);
            cpuCamera.cullingMask = 1 << 8;
            gpuCamera.cullingMask = 1;
            CreateLight(new Vector3(30f, 0f, 0f));

            Transform prefab = CreateGraphPrefab("Graph/Point URP 3D");
            prefab.gameObject.layer = 8;
            Mesh mesh = prefab.GetComponent<MeshFilter>().sharedMesh;
            Graph03 cpu = CreateCpuGraph<Graph03>(prefab, resolution);
            SetField(cpu, "function", function);

            GameObject gpuObject = CreateObject("第05章 GPU グラフ");
            gpuObject.SetActive(false);
            Graph05 gpu = gpuObject.AddComponent<Graph05>();
            Material material = CreateMaterial("Basics/ComputeShaders/Point GPU");
            material.enableInstancing = true;
            SetField(gpu, "resolution", resolution);
            SetField(gpu, "function", (Functions05.FunctionName)(int)function);
            SetField(gpu, "functionDuration", 10000f);
            SetField(gpu, "computeShader", LoadAsset<ComputeShader>(
                "Assets/Basics/05-compute-shaders/Shaders/FunctionLibraryGPU.compute"));
            SetField(gpu, "material", material);
            SetField(gpu, "mesh", mesh);
            gpuObject.SetActive(true);
            yield return WaitForRendering();

            // 両方の Update が同じフレームの Time.time を使った後に読む。
            float time = Time.time;
            Color32[] cpuPixels = Capture(cpuCamera, "05-" + function + "-cpu.png");
            Color32[] gpuPixels = Capture(gpuCamera, "05-" + function + "-gpu.png");
            AssertRendered(cpuPixels);
            AssertRendered(gpuPixels);
            // Sphere と Torus は、原典の「More Details」どおり GPU 版だけ波を細かくしているので、
            // 第03章との一致は見ず、GPU 版の係数で求めた位置と比べる。
            bool moreDetail = function == Functions03.FunctionName.Sphere || function == Functions03.FunctionName.Torus;
            if (!moreDetail) AssertGraphOccupancy(cpuPixels, gpuPixels);

            var positions = new Vector3[resolution * resolution];
            ReadGraphField<ComputeBuffer>(gpu, "positionsBuffer").GetData(positions, 0, 0, positions.Length);
            Transform[] cpuPoints = ReadGraphField<Transform[]>(cpu, "points");
            float step = 2f / resolution;
            float maximumError = 0f;
            for (int i = 0; i < positions.Length; i++)
            {
                Vector3 expected = cpuPoints[i].localPosition;
                if (moreDetail)
                {
                    float u = (i % resolution + 0.5f) * step - 1f;
                    float v = (i / resolution + 0.5f) * step - 1f;
                    expected = DetailedGpuFunction(function, u, v, time);
                }
                maximumError = Mathf.Max(maximumError, Vector3.Distance(positions[i], expected));
            }
            TestContext.WriteLine(function + " CPU/GPU 最大位置誤差 = " + maximumError);
            Assert.That(maximumError, Is.LessThan(0.002f), moreDetail
                ? function + " の ComputeBuffer の位置が、細かくした係数で求めた位置と一致すること"
                : function + " の ComputeBuffer の位置が第03章の同じ関数・解像度と一致すること");
        }

        // FunctionLibraryGPU.compute の Sphere と Torus を C# で書き写したもの。
        static Vector3 DetailedGpuFunction(Functions03.FunctionName function, float u, float v, float t)
        {
            const float pi = Mathf.PI;
            Vector3 p;
            if (function == Functions03.FunctionName.Sphere)
            {
                float r = 0.9f + 0.1f * Mathf.Sin(pi * (12f * u + 8f * v + t));
                float s = r * Mathf.Cos(0.5f * pi * v);
                p.x = s * Mathf.Sin(pi * u);
                p.y = r * Mathf.Sin(0.5f * pi * v);
                p.z = s * Mathf.Cos(pi * u);
                return p;
            }
            float r1 = 0.7f + 0.1f * Mathf.Sin(pi * (8f * u + 0.5f * t));
            float r2 = 0.15f + 0.05f * Mathf.Sin(pi * (16f * u + 8f * v + 3f * t));
            float s2 = r1 + r2 * Mathf.Cos(pi * v);
            p.x = s2 * Mathf.Sin(pi * u);
            p.y = r2 * Mathf.Sin(pi * v);
            p.z = s2 * Mathf.Cos(pi * u);
            return p;
        }

        Transform CreateGraphPrefab(string shaderName)
        {
            GameObject prefab = CreatePrimitive(PrimitiveType.Cube);
            prefab.name = "点のプレハブ相当";
            prefab.transform.position = new Vector3(100f, 100f, 100f);
            Material material = CreateMaterial(shaderName);
            if (material.HasProperty("_Smoothness")) material.SetFloat("_Smoothness", 0f);
            prefab.GetComponent<Renderer>().sharedMaterial = material;
            return prefab.transform;
        }

        T CreateCpuGraph<T>(Transform prefab, int resolution) where T : MonoBehaviour
        {
            GameObject root = CreateObject(typeof(T).Namespace);
            root.SetActive(false);
            T graph = root.AddComponent<T>();
            SetField(graph, "pointPrefab", prefab);
            SetField(graph, "resolution", resolution);
            root.SetActive(true);
            return graph;
        }

        static T ReadGraphField<T>(object target, string name)
        {
            FieldInfo field = target.GetType().GetField(name, BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(field, Is.Not.Null, "検証するフィールドがあること " + name);
            return (T)field.GetValue(target);
        }

        static void AssertGraphColorTrends(Color32[] pixels)
        {
            double leftRed = 0, rightRed = 0, bottomGreen = 0, topGreen = 0;
            int left = 0, right = 0, bottom = 0, top = 0;
            Color32 background = pixels[0];
            for (int y = 0; y < Height; y++)
            {
                for (int x = 0; x < Width; x++)
                {
                    Color32 pixel = pixels[y * Width + x];
                    if (!IsForeground(pixel, background)) continue;
                    if (x < Width / 2) { leftRed += pixel.r / 255.0; left++; }
                    else { rightRed += pixel.r / 255.0; right++; }
                    if (y < Height / 2) { bottomGreen += pixel.g / 255.0; bottom++; }
                    else { topGreen += pixel.g / 255.0; top++; }
                }
            }
            Assert.That(Mathf.Min(left, right, bottom, top), Is.GreaterThan(30), "画面の左右・上下に点が描かれること");
            double redDifference = rightRed / right - leftRed / left;
            double greenDifference = topGreen / top - bottomGreen / bottom;
            TestContext.WriteLine("赤の右−左 = " + redDifference + "、緑の上−下 = " + greenDifference);
            Assert.That(redDifference, Is.GreaterThan(0.04), "x が増える画面右側ほど赤が強いこと");
            Assert.That(greenDifference, Is.GreaterThan(0.04), "y が増える画面上側ほど緑が強いこと");
        }

        static void AssertGraphOccupancy(Color32[] cpuPixels, Color32[] gpuPixels)
        {
            const int columns = 40, rows = 24;
            var cpuCells = new bool[columns * rows];
            var gpuCells = new bool[columns * rows];
            var occupiedColumns = new bool[columns];
            var occupiedRows = new bool[rows];
            for (int y = 0; y < Height; y++)
            {
                for (int x = 0; x < Width; x++)
                {
                    int column = x * columns / Width, row = y * rows / Height;
                    int cell = row * columns + column;
                    if (IsForeground(cpuPixels[y * Width + x], cpuPixels[0])) cpuCells[cell] = true;
                    if (!IsForeground(gpuPixels[y * Width + x], gpuPixels[0])) continue;
                    gpuCells[cell] = true;
                    occupiedColumns[column] = true;
                    occupiedRows[row] = true;
                }
            }
            int intersection = 0, union = 0, usedColumns = 0, usedRows = 0;
            for (int i = 0; i < cpuCells.Length; i++)
            {
                if (cpuCells[i] && gpuCells[i]) intersection++;
                if (cpuCells[i] || gpuCells[i]) union++;
            }
            foreach (bool occupied in occupiedColumns) if (occupied) usedColumns++;
            foreach (bool occupied in occupiedRows) if (occupied) usedRows++;
            double agreement = union > 0 ? (double)intersection / union : 0;
            TestContext.WriteLine("GPU 分布 " + usedColumns + " 列 × " + usedRows + " 行、CPU/GPU 分布 IoU = " + agreement);
            Assert.That(usedColumns, Is.GreaterThanOrEqualTo(10), "点が原点に重ならず多数の列へ分布すること");
            Assert.That(usedRows, Is.GreaterThanOrEqualTo(5), "点が多数の行へ分布すること");
            Assert.That(agreement, Is.GreaterThan(0.85), "CPU03 と GPU05 の描画された点の分布が一致すること");
        }
    }
}
