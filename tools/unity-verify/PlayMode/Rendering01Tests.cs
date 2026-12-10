using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using R01 = CSharpLearn.Rendering.Matrices;

namespace UnityVerify
{
    public sealed class Rendering01Tests
    {
        GameObject owner;

        [TearDown] public void TearDown() { if (owner != null) Object.DestroyImmediate(owner); }

        T Component<T>() where T : Component
        {
            if (owner == null) owner = new GameObject("Rendering 01 test");
            return owner.AddComponent<T>();
        }

        static void AssertPoint(Vector3 actual, Vector3 expected, string message = null)
        {
            Assert.That(actual.x, Is.EqualTo(expected.x).Within(1e-4f), message + " x " + actual);
            Assert.That(actual.y, Is.EqualTo(expected.y).Within(1e-4f), message + " y " + actual);
            Assert.That(actual.z, Is.EqualTo(expected.z).Within(1e-4f), message + " z " + actual);
        }

        static float Difference(Matrix4x4 a, Matrix4x4 b)
        {
            float largest = 0f;
            for (int i = 0; i < 16; i++) largest = Mathf.Max(largest, Mathf.Abs(a[i] - b[i]));
            return largest;
        }

        [Test] public void RD01_平行移動と拡大縮小の行列は期待した座標を返す()
        {
            var move = Component<R01.PositionTransformation>();
            move.position = new Vector3(2f, -3f, 5f);
            Assert.That(move.Matrix.GetColumn(3), Is.EqualTo(new Vector4(2f, -3f, 5f, 1f)));
            AssertPoint(move.Apply(new Vector3(1f, 1f, 1f)), new Vector3(3f, -2f, 6f), "移動");

            var scale = Component<R01.ScaleTransformation>();
            Assert.That(scale.Matrix, Is.EqualTo(Matrix4x4.identity), "既定の倍率は 1");
            scale.scale = new Vector3(2f, 0.5f, -1f);
            Assert.That(new Vector3(scale.Matrix.m00, scale.Matrix.m11, scale.Matrix.m22), Is.EqualTo(scale.scale));
            AssertPoint(scale.Apply(new Vector3(3f, 4f, 5f)), new Vector3(6f, 2f, -5f), "拡大縮小");

            // 掛ける順を替えると、移動量まで倍率がかかるかどうかが変わります。
            AssertPoint((move.Matrix * scale.Matrix).MultiplyPoint(Vector3.one), new Vector3(4f, -2.5f, 4f), "S の後に T");
            AssertPoint((scale.Matrix * move.Matrix).MultiplyPoint(Vector3.one), new Vector3(6f, -1f, -6f), "T の後に S");
        }

        [Test] public void RD01_回転行列はZYXの順の積でUnityのオイラー角とは異なる()
        {
            var rotation = Component<R01.RotationTransformation>();

            rotation.rotation = new Vector3(0f, 0f, 90f);
            AssertPoint(rotation.Apply(Vector3.right), Vector3.up, "Z 90°");
            rotation.rotation = new Vector3(90f, 0f, 0f);
            AssertPoint(rotation.Apply(Vector3.up), Vector3.forward, "X 90°");
            rotation.rotation = new Vector3(0f, 90f, 0f);
            AssertPoint(rotation.Apply(Vector3.forward), Vector3.right, "Y 90°");

            rotation.rotation = new Vector3(30f, 45f, 60f);
            Matrix4x4 x = Matrix4x4.Rotate(Quaternion.AngleAxis(30f, Vector3.right));
            Matrix4x4 y = Matrix4x4.Rotate(Quaternion.AngleAxis(45f, Vector3.up));
            Matrix4x4 z = Matrix4x4.Rotate(Quaternion.AngleAxis(60f, Vector3.forward));
            Assert.That(Difference(rotation.Matrix, x * y * z), Is.LessThan(1e-5f), "R_x * R_y * R_z");
            Assert.That(Difference(rotation.Matrix, z * y * x), Is.GreaterThan(0.3f), "掛ける順を逆にすると違う");

            Matrix4x4 unity = Matrix4x4.Rotate(Quaternion.Euler(30f, 45f, 60f));
            Assert.That(Difference(unity, y * x * z), Is.LessThan(1e-5f), "Unity は Z → X → Y の順");
            Assert.That(Difference(rotation.Matrix, unity), Is.GreaterThan(0.1f), "同じ角度でも結果が違う");
        }

        [Test] public void RD01_格子は付いた順の行列の積を全部の点へ適用する()
        {
            var grid = Component<R01.TransformationGrid>();
            grid.gridResolution = 3;
            var scale = Component<R01.ScaleTransformation>();
            scale.scale = new Vector3(2f, 2f, 2f);
            var rotation = Component<R01.RotationTransformation>();
            rotation.rotation = new Vector3(0f, 0f, 90f);
            var move = Component<R01.PositionTransformation>();
            move.position = new Vector3(10f, 0f, 0f);
            grid.Refresh();

            Assert.That(grid.PointCount, Is.EqualTo(27));
            // 作り直し前の点（付けた直後の 10×10×10）は、フレームの終わりに消えるまで非表示で残ります。
            int active = 0;
            foreach (Transform child in grid.transform)
                if (child.gameObject.activeSelf) active++;
            Assert.That(active, Is.EqualTo(27));
            Assert.That(grid.GetCoordinates(0, 0, 0), Is.EqualTo(new Vector3(-1f, -1f, -1f)));
            Assert.That(grid.GetCoordinates(2, 1, 0), Is.EqualTo(new Vector3(1f, 0f, -1f)));
            Matrix4x4 expected = move.Matrix * rotation.Matrix * scale.Matrix;
            Assert.That(Difference(grid.CombinedMatrix, expected), Is.LessThan(1e-5f), "M = T2 * T1 * T0");
            // (1, 0, -1) → 2 倍 (2, 0, -2) → Z 90° (0, 2, -2) → 移動 (10, 2, -2)
            AssertPoint(grid.GetPointLocalPosition(0 * 9 + 1 * 3 + 2), new Vector3(10f, 2f, -2f), "格子点");
            for (int z = 0; z < 3; z++)
            for (int y = 0; y < 3; y++)
            for (int x = 0; x < 3; x++)
                AssertPoint(grid.GetPointLocalPosition(z * 9 + y * 3 + x),
                    expected.MultiplyPoint(grid.GetCoordinates(x, y, z)), $"点 {x},{y},{z}");

            // 止めた変換は積に入りません。
            move.enabled = false;
            grid.Refresh();
            AssertPoint(grid.GetPointLocalPosition(1 * 9 + 1 * 3 + 1), Vector3.zero, "移動を止めた中心点");

            grid.gridResolution = 4;
            grid.Refresh();
            Assert.That(grid.GridResolution, Is.EqualTo(4));
            Assert.That(grid.PointCount, Is.EqualTo(64));
            grid.gridResolution = 0;
            grid.Refresh();
            Assert.That(grid.GridResolution, Is.EqualTo(1));
            Assert.That(grid.PointCount, Is.EqualTo(1));
        }

        [Test] public void RD01_正射影はZを捨て透視投影は遠いほど原点へ縮める()
        {
            var projection = Component<R01.CameraTransformation>();
            projection.perspective = false;
            AssertPoint(projection.Apply(new Vector3(3f, -2f, 7f)), new Vector3(3f, -2f, 0f), "正射影");

            projection.perspective = true;
            projection.focalLength = 2f;
            Assert.That(projection.Matrix.GetRow(3), Is.EqualTo(new Vector4(0f, 0f, 1f, 0f)));
            AssertPoint(projection.Apply(new Vector3(3f, -2f, 4f)), new Vector3(1.5f, -1f, 0f), "f·x/z");
            AssertPoint(projection.Apply(new Vector3(3f, -2f, 8f)), new Vector3(0.75f, -0.5f, 0f), "2 倍遠い点");
            Vector3 near = projection.Apply(new Vector3(1f, 1f, 2f));
            Vector3 far = projection.Apply(new Vector3(1f, 1f, 20f));
            Assert.That(far.magnitude, Is.LessThan(near.magnitude * 0.2f), "遠い点ほど中央へ寄る");

            // z = 0 の点は割り算できないので、格子は置かずに隠します。
            var grid = Component<R01.TransformationGrid>();
            grid.gridResolution = 3;
            grid.Refresh();
            int hidden = 0;
            // 作り直し前の 1000 点は非表示で破棄を待っているので、アクティブな子だけを数えます。
            MeshRenderer[] pointRenderers = grid.GetComponentsInChildren<MeshRenderer>(false);
            Assert.That(pointRenderers.Length, Is.EqualTo(27));
            foreach (var pointRenderer in pointRenderers)
                if (!pointRenderer.enabled) hidden++;
            Assert.That(hidden, Is.EqualTo(9), "z = 0 の面の 9 点だけが隠れる");
            for (int i = 0; i < grid.PointCount; i++)
            {
                Vector3 point = grid.GetPointLocalPosition(i);
                Assert.That(float.IsNaN(point.x + point.y + point.z) || float.IsInfinity(point.x + point.y + point.z),
                    Is.False, "壊れた座標を代入しない");
            }
        }

        [UnityTest] public IEnumerator RD01_シーンは更新で壊れず破棄で自分のマテリアルを片付ける()
        {
            var scene = R01.Rendering01Scene.Create(4, true, false);
            owner = scene.gameObject;
            yield return null;
            yield return null;

            Assert.That(scene.Grid.PointCount, Is.EqualTo(64));
            Assert.That(scene.Projection.enabled, Is.False);
            Material material = scene.PointMaterial;
            Assert.That(material.shader.name, Is.EqualTo("Universal Render Pipeline/Lit"));
            Assert.That(scene.Grid.OwnedMaterial, Is.Null, "借りたマテリアルがあるので作らない");
            Mesh cube = scene.Grid.GetComponentInChildren<MeshFilter>().sharedMesh;
            AssertPoint(scene.Grid.GetPointLocalPosition(0),
                scene.Grid.CombinedMatrix.MultiplyPoint(scene.Grid.GetCoordinates(0, 0, 0)), "最初の点");

            // カメラ変換を入れると、全部の点が z = 0 の面に写ります。
            scene.Projection.enabled = true;
            yield return null;
            for (int i = 0; i < scene.Grid.PointCount; i++)
                Assert.That(scene.Grid.GetPointLocalPosition(i).z, Is.EqualTo(0f).Within(1e-5f));
            foreach (var pointRenderer in scene.Grid.GetComponentsInChildren<MeshRenderer>())
                Assert.That(pointRenderer.enabled, Is.True, "全部の点がカメラの前にある");

            var alone = new GameObject("Grid alone").AddComponent<R01.TransformationGrid>();
            Material owned;
            try
            {
                alone.gridResolution = 2;
                alone.Refresh();
                owned = alone.OwnedMaterial;
                Assert.That(owned, Is.Not.Null);
                yield return null;
            }
            finally
            {
                if (alone != null) Object.DestroyImmediate(alone.gameObject);
            }

            Object.DestroyImmediate(owner);
            yield return null;
            Assert.That(material == null, Is.True, "シーンが作ったマテリアル");
            Assert.That(owned == null, Is.True, "格子が作ったマテリアル");
            Assert.That(cube != null, Is.True, "組み込みの立方体メッシュは残る");
            LogAssert.NoUnexpectedReceived();
        }
    }
}
