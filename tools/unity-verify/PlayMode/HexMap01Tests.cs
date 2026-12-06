using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.CreatingAHexagonalGrid;

namespace UnityVerify
{
    public sealed class HexMap01Tests
    {
        GameObject owner;

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
        }

        H.HexGrid Grid(int width = 6, int height = 6)
        {
            owner = new GameObject("Hex Map 01 test");
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(width, height);
            return grid;
        }

        [Test]
        public void HM01_外半径十の六つの角は内半径と時計回りの位置に合う()
        {
            Vector3[] expected = {
                new Vector3(0f, 0f, 10f), new Vector3(8.660254f, 0f, 5f),
                new Vector3(8.660254f, 0f, -5f), new Vector3(0f, 0f, -10f),
                new Vector3(-8.660254f, 0f, -5f), new Vector3(-8.660254f, 0f, 5f)
            };
            Assert.That(H.HexMetrics.InnerRadius, Is.EqualTo(8.660254f).Within(0.00001f));
            for (int corner = 0; corner < expected.Length; corner++)
                Assert.That(Vector3.Distance(H.HexMetrics.GetCorner(corner), expected[corner]), Is.LessThan(0.00001f));
        }

        [Test]
        public void HM01_奇数行を半歩ずらして立方体座標の和を零に保つ()
        {
            H.HexCoordinates coordinates = H.HexCoordinates.FromOffsetCoordinates(2, 3);
            Assert.That(coordinates.X, Is.EqualTo(1));
            Assert.That(coordinates.Y, Is.EqualTo(-4));
            Assert.That(coordinates.Z, Is.EqualTo(3));
            Assert.That(Vector3.Distance(H.HexMetrics.Position(2, 3), new Vector3(43.30127f, 0f, 45f)), Is.LessThan(0.0001f));
            Assert.That(H.HexMetrics.Position(2, 2).x, Is.EqualTo(34.641016f).Within(0.0001f));
        }

        [Test]
        public void HM01_三成分の丸めのずれを直して境目に近い点を北東へ割り当てる()
        {
            H.HexCoordinates coordinates = H.HexCoordinates.FromPosition(new Vector3(9f, 0f, 6f));
            Assert.That(coordinates.X, Is.Zero);
            Assert.That(coordinates.Y, Is.EqualTo(-1));
            Assert.That(coordinates.Z, Is.EqualTo(1));
        }

        [Test]
        public void HM01_三十六セルを六枚ずつの上向き三角形で描く()
        {
            H.HexGrid grid = Grid();
            Assert.That(grid.Cells.Length, Is.EqualTo(36));
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(648));
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(648));
            Vector3[] vertices = grid.Mesh.vertices;
            int[] indices = grid.Mesh.triangles;
            for (int i = 0; i < indices.Length; i += 3)
                Assert.That(Vector3.Cross(vertices[indices[i + 1]] - vertices[indices[i]], vertices[indices[i + 2]] - vertices[indices[i]]).y,
                    Is.GreaterThan(0f), "triangle " + i / 3);
        }

        [Test]
        public void HM01_盤を移動回転しても世界座標から同じセルを選び盤外を断る()
        {
            H.HexGrid grid = Grid(3, 3);
            owner.transform.SetPositionAndRotation(new Vector3(12f, 3f, -8f), Quaternion.Euler(0f, 35f, 0f));
            Vector3 world = owner.transform.TransformPoint(H.HexMetrics.Position(2, 1));
            Assert.That(grid.GetCell(world), Is.SameAs(grid.Cells[5]));
            Assert.That(grid.GetCell(owner.transform.TransformPoint(new Vector3(-200f, 0f, 0f))), Is.Null);
        }

        [Test]
        public void HM01_当たり判定の位置を塗ると選んだセルの十八頂点だけ色が変わる()
        {
            H.HexGrid grid = Grid(3, 3);
            Vector3 center = H.HexMetrics.Position(1, 1);
            Physics.SyncTransforms();
            MeshCollider collider = owner.GetComponentInChildren<MeshCollider>();
            Assert.That(collider.Raycast(new Ray(center + Vector3.up * 30f, Vector3.down), out RaycastHit hit, 50f), Is.True);
            const int selectedCell = 4;
            const int verticesPerCell = 18;
            Color[] originalColors = grid.Mesh.colors;
            Assert.That(originalColors.Length, Is.EqualTo(grid.Cells.Length * verticesPerCell));

            Color paint = H.HexMapEditor.Palette[0];
            Assert.That(grid.Cells[selectedCell].Color, Is.Not.EqualTo(paint));
            Assert.That(grid.ColorCell(hit.point, paint), Is.True);
            Assert.That(grid.Cells[selectedCell].Color, Is.EqualTo(paint));
            Color[] colors = grid.Mesh.colors;
            Assert.That(colors.Length, Is.EqualTo(originalColors.Length));
            for (int vertex = 0; vertex < colors.Length; vertex++)
            {
                Color expected = vertex / verticesPerCell == selectedCell ? paint : originalColors[vertex];
                Assert.That(colors[vertex], Is.EqualTo(expected), $"vertex {vertex}");
            }
            Assert.That(grid.ColorCell(new Vector3(-200f, 0f, 0f), Color.black), Is.False);
        }
    }
}
