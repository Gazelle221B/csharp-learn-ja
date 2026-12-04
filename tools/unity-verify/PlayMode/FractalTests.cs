using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using JobsFractal = CatlikeBasics.Jobs.Fractal;
using OrganicFractal = CatlikeBasics.OrganicVariety.Fractal;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        [UnityTest]
        public IEnumerator 第06章_行列バッファの枝が広がり本体の移動に追従する()
        {
            Camera camera = CreateCamera(new Vector3(0f, 0.35f, -8f), new Vector3(0f, 0.35f, 0f), 2f);
            CreateLight(new Vector3(35f, -25f, 0f));
            GameObject prototype = CreatePrimitive(PrimitiveType.Cube);
            Mesh mesh = prototype.GetComponent<MeshFilter>().sharedMesh;
            prototype.SetActive(false);
            Material material = CreateMaterial("Basics/Jobs/Fractal");
            material.enableInstancing = true;
            material.SetColor("_BaseColor", new Color(0.95f, 0.6f, 0.15f));

            GameObject root = CreateObject("第06章のフラクタル");
            root.SetActive(false);
            root.transform.position = new Vector3(-0.6f, 0f, 0f);
            root.transform.rotation = Quaternion.Euler(0f, 37f, 12f);
            JobsFractal fractal = root.AddComponent<JobsFractal>();
            SetField(fractal, "depth", 4);
            SetField(fractal, "mesh", mesh);
            SetField(fractal, "material", material);
            root.SetActive(true);
            yield return WaitForRendering();

            Color32[] before = Capture(camera, "06-fractal-matrices.png");
            AssertRendered(before);
            Vector2 firstCentroid = FractalCentroid(before, false, out int firstCount, out Rect bounds);
            Assert.That(bounds.width, Is.GreaterThan(110f), "枝が左右へ広がり、全インスタンスが原点に重なっていないこと");
            Assert.That(bounds.height, Is.GreaterThan(110f), "複数階層の行列の位置とスケールが上下方向にも反映されること");

            root.transform.position += Vector3.right * 1.2f;
            yield return WaitForRendering();
            Color32[] after = Capture(camera, "06-fractal-translated.png");
            AssertRendered(after);
            Vector2 secondCentroid = FractalCentroid(after, false, out int secondCount, out _);
            float expectedShift = 1.2f * Height / (2f * camera.orthographicSize);
            Assert.That(secondCentroid.x - firstCentroid.x, Is.EqualTo(expectedShift).Within(12f),
                "float3x4 の位置列が正しく読み込まれ、本体の平行移動だけ画面上の重心が移動すること");
            Assert.That((float)secondCount / firstCount, Is.InRange(0.75f, 1.25f),
                "移動後も枝の描画面積が保たれること");
            Debug.Log($"第06章 行列の描画範囲 {bounds.width:F1}×{bounds.height:F1}px、移動量 {secondCentroid.x - firstCentroid.x:F1}px、期待値 {expectedShift:F1}px");
        }

        [UnityTest]
        public IEnumerator 第07章_最大のたるみで赤い枝の重心が下がる()
        {
            Camera camera = CreateCamera(new Vector3(0f, 0.3f, -8f), new Vector3(0f, 0.3f, 0f), 2f);
            CreateLight(new Vector3(35f, -25f, 0f));
            GameObject prototype = CreatePrimitive(PrimitiveType.Cube);
            Mesh mesh = prototype.GetComponent<MeshFilter>().sharedMesh;
            prototype.SetActive(false);
            Material material = CreateMaterial("Basics/OrganicVariety/Fractal");
            material.enableInstancing = true;

            GameObject straight = CreateOrganicFractal(mesh, material, 0f);
            yield return WaitForRendering();
            Color32[] before = Capture(camera, "07-fractal-sag-zero.png");
            AssertRendered(before);
            Vector2 straightCentroid = FractalCentroid(before, true, out int straightCount, out _);
            Assert.That(straightCount, Is.GreaterThan(200), "たるみ 0 度で赤い枝が描画されること");

            // 送信済みの描画が使うバッファを保持したまま、最初の木を撮影範囲から外す。
            straight.transform.position = Vector3.right * 100f;
            CreateOrganicFractal(mesh, material, 90f);
            yield return WaitForRendering();
            Color32[] after = Capture(camera, "07-fractal-sag-maximum.png");
            AssertRendered(after);
            Vector2 sagCentroid = FractalCentroid(after, true, out int sagCount, out _);
            Assert.That(sagCount, Is.GreaterThan(200), "たるみ 90 度でも赤い枝が描画されること");
            Assert.That(sagCentroid.y, Is.LessThan(straightCentroid.y - 5f),
                "たるみを 0 度から最大 90 度へ増やすと、赤い枝のピクセル重心が下へ動くこと。画像の下端が y=0");
            Debug.Log($"第07章 赤い枝の重心 y は 0 度={straightCentroid.y:F1}px、90 度={sagCentroid.y:F1}px。原典 Organic Variety と同じ cross(up(), upAxis) の正の回転を確認");
        }

        GameObject CreateOrganicFractal(Mesh mesh, Material material, float sagAngle)
        {
            // 両方の画像で色の数列と枝の初期条件を一致させ、自転を止める。
            Random.State randomState = Random.state;
            Random.InitState(734);
            GameObject root = CreateObject("第07章のフラクタル");
            root.SetActive(false);
            OrganicFractal fractal = root.AddComponent<OrganicFractal>();
            SetField(fractal, "depth", 4);
            SetField(fractal, "mesh", mesh);
            SetField(fractal, "leafMesh", mesh);
            SetField(fractal, "material", material);
            Color branchColor = new Color(0.95f, 0.08f, 0.04f, 0f);
            Gradient gradient = new Gradient();
            gradient.SetKeys(
                new[] { new GradientColorKey(branchColor, 0f), new GradientColorKey(branchColor, 1f) },
                new[] { new GradientAlphaKey(0f, 0f), new GradientAlphaKey(0f, 1f) }
            );
            SetField(fractal, "gradientA", gradient);
            SetField(fractal, "gradientB", gradient);
            SetField(fractal, "leafColorA", new Color(0.04f, 0.8f, 0.08f, 0f));
            SetField(fractal, "leafColorB", new Color(0.04f, 0.8f, 0.08f, 0f));
            SetField(fractal, "maxSagAngleA", sagAngle);
            SetField(fractal, "maxSagAngleB", sagAngle);
            SetField(fractal, "spinSpeedA", 0f);
            SetField(fractal, "spinSpeedB", 0f);
            root.SetActive(true);
            Random.state = randomState;
            return root;
        }

        static Vector2 FractalCentroid(Color32[] pixels, bool redBranchesOnly, out int count, out Rect bounds)
        {
            double sumX = 0d, sumY = 0d;
            count = 0;
            int minX = Width, minY = Height, maxX = 0, maxY = 0;
            Color32 background = pixels[0];
            for (int y = 0; y < Height; y++)
            {
                for (int x = 0; x < Width; x++)
                {
                    Color32 pixel = pixels[y * Width + x];
                    if (!IsForeground(pixel, background)) continue;
                    if (redBranchesOnly && !(pixel.r > 20 && pixel.r > pixel.g * 1.5f && pixel.r > pixel.b * 1.5f)) continue;
                    count++;
                    sumX += x;
                    sumY += y;
                    minX = Mathf.Min(minX, x);
                    maxX = Mathf.Max(maxX, x);
                    minY = Mathf.Min(minY, y);
                    maxY = Mathf.Max(maxY, y);
                }
            }
            Assert.That(count, Is.GreaterThan(0), "重心を求める対象のピクセルが存在すること");
            bounds = Rect.MinMaxRect(minX, minY, maxX, maxY);
            return new Vector2((float)(sumX / count), (float)(sumY / count));
        }
    }
}
