using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.ElevationAndTerraces;

namespace UnityVerify
{
    public sealed class HexMap03Tests
    {
        GameObject owner;

        H.HexGrid Grid(int width = 2, int height = 1)
        {
            owner = new GameObject("Hex Map 03 test");
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(width, height);
            return grid;
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
        }

        [Test]
        public void HM03_五段の横移動と二枚の平らな踊り場を数値で確かめる()
        {
            float[] heights = { 0, 1, 1, 2, 2, 3 };
            for (int step = 0; step <= 5; step++)
            {
                Vector3 point = H.HexMetrics.TerraceLerp(Vector3.zero, new Vector3(5, 3, 0), step);
                Assert.That(point.x, Is.EqualTo(step).Within(0.00001f));
                Assert.That(point.y, Is.EqualTo(heights[step]).Within(0.00001f));
                Color color = H.HexMetrics.TerraceLerp(Color.red, Color.blue, step);
                Assert.That(color.r, Is.EqualTo(1f - step / 5f).Within(0.00001f));
                Assert.That(color.b, Is.EqualTo(step / 5f).Within(0.00001f));
            }
        }

        [Test]
        public void HM03_高さ差が零と一と二以上で平地と坂と崖に分かれる()
        {
            Assert.That(H.HexMetrics.GetEdgeType(2, 2), Is.EqualTo(H.HexEdgeType.Flat));
            Assert.That(H.HexMetrics.GetEdgeType(2, 3), Is.EqualTo(H.HexEdgeType.Slope));
            Assert.That(H.HexMetrics.GetEdgeType(3, 2), Is.EqualTo(H.HexEdgeType.Slope));
            Assert.That(H.HexMetrics.GetEdgeType(0, 2), Is.EqualTo(H.HexEdgeType.Cliff));
            Assert.That(H.HexMetrics.GetEdgeType(6, 0), Is.EqualTo(H.HexEdgeType.Cliff));
        }

        [Test]
        public void HM03_二セルの坂だけを五枚の四角形に分ける()
        {
            H.HexGrid grid = Grid();
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(40));
            grid.Cells[1].Elevation = 1;
            grid.Refresh();
            Assert.That(grid.Cells[1].Position.y, Is.EqualTo(5));
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(56));
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(66));
            grid.Cells[1].Elevation = 2;
            grid.Refresh();
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(40));
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(42));
        }

        [Test]
        public void HM03_坂の橋に赤から青への五分の一の色が入る()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].Color = Color.red;
            grid.Cells[1].Color = Color.blue;
            grid.Cells[1].Elevation = 1;
            grid.Refresh();
            Vector3[] points = grid.Mesh.vertices;
            Color[] colors = grid.Mesh.colors;
            int matches = 0;
            for (int i = 0; i < points.Length; i++)
            {
                if (Mathf.Abs(points[i].x - 7.361216f) > 0.0001f) continue;
                Assert.That(points[i].y, Is.EqualTo(5f / 3f).Within(0.00001f));
                Assert.That(colors[i].r, Is.EqualTo(0.8f).Within(0.00001f));
                Assert.That(colors[i].b, Is.EqualTo(0.2f).Within(0.00001f));
                matches++;
            }
            Assert.That(matches, Is.EqualTo(4));
        }

        [Test]
        public void HM03_三セルの高さを全組合せで回して裏返りや欠けた値を検出する()
        {
            H.HexGrid grid = Grid(2, 2);
            for (int a = 0; a < 4; a++)
            for (int b = 0; b < 4; b++)
            for (int c = 0; c < 4; c++)
            {
                grid.Cells[0].Elevation = a;
                grid.Cells[2].Elevation = b;
                grid.Cells[1].Elevation = c;
                grid.Refresh();
                Vector3[] points = grid.Mesh.vertices;
                int[] indices = grid.Mesh.triangles;
                Assert.That(points.Length, Is.GreaterThanOrEqualTo(95));
                Assert.That(grid.Mesh.colors.Length, Is.EqualTo(points.Length));
                for (int i = 0; i < indices.Length; i += 3)
                {
                    Vector3 cross = Vector3.Cross(points[indices[i + 1]] - points[indices[i]], points[indices[i + 2]] - points[indices[i]]);
                    Assert.That(cross.y, Is.GreaterThan(0f), $"heights {a}/{b}/{c}, triangle {i / 3}");
                }
            }
        }

        [Test]
        public void HM03_編集した高さに当たり判定が追随し色だけの編集もできる()
        {
            H.HexGrid grid = Grid();
            H.HexMapEditor editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.SelectColor(1);
            editor.SetElevation(3);
            editor.PaintSelected();
            Assert.That(grid.Cells[0].Elevation, Is.EqualTo(3));
            Assert.That(grid.Cells[0].Color, Is.EqualTo(Color.green));
            Physics.SyncTransforms();
            Assert.That(grid.GetComponent<MeshCollider>().Raycast(new Ray(new Vector3(0, 100, 0), Vector3.down), out RaycastHit hit, 200), Is.True);
            Assert.That(hit.point.y, Is.EqualTo(15f).Within(0.001f));
            Assert.That(grid.GetCell(hit.point), Is.SameAs(grid.Cells[0]));
            editor.ApplyElevation = false;
            editor.SetElevation(0);
            editor.SelectColor(2);
            editor.PaintSelected();
            Assert.That(grid.Cells[0].Elevation, Is.EqualTo(3));
            Assert.That(grid.Cells[0].Color, Is.EqualTo(Color.blue));
        }
    }
}
