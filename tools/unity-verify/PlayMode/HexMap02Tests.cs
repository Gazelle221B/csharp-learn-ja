using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.BlendingCellColors;

namespace UnityVerify
{
    public sealed class HexMap02Tests
    {
        GameObject owner;

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
        }

        H.HexGrid Grid(int width = 3, int height = 3)
        {
            owner = new GameObject("Hex Map 02 test");
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(width, height);
            return grid;
        }

        [Test]
        public void HM02_奇数行と偶数行の南側の隣は逆方向からも戻れる()
        {
            H.HexGrid grid = Grid();
            H.HexCell odd = grid.Cells[4];
            H.HexCell even = grid.Cells[7];
            Assert.That(odd.GetNeighbor(H.HexDirection.SW), Is.SameAs(grid.Cells[1]));
            Assert.That(odd.GetNeighbor(H.HexDirection.SE), Is.SameAs(grid.Cells[2]));
            Assert.That(even.GetNeighbor(H.HexDirection.SW), Is.SameAs(grid.Cells[3]));
            Assert.That(even.GetNeighbor(H.HexDirection.SE), Is.SameAs(grid.Cells[4]));
            foreach (H.HexCell cell in grid.Cells)
            {
                for (int direction = 0; direction < 6; direction++)
                {
                    H.HexDirection d = (H.HexDirection)direction;
                    H.HexCell neighbor = cell.GetNeighbor(d);
                    if (neighbor != null) Assert.That(neighbor.GetNeighbor(H.HexDirectionExtensions.Opposite(d)), Is.SameAs(cell));
                }
            }
        }

        [Test]
        public void HM02_中央四分の三と東の橋の長さが数値で合う()
        {
            Assert.That(H.HexMetrics.SolidFactor, Is.EqualTo(0.75f));
            Assert.That(H.HexMetrics.BlendFactor, Is.EqualTo(0.25f));
            Vector3 bridge = H.HexMetrics.GetBridge(H.HexDirection.E);
            Assert.That(bridge.x, Is.EqualTo(4.330127f).Within(0.00001f));
            Assert.That(bridge.y, Is.Zero);
            Assert.That(bridge.z, Is.Zero);
        }

        [Test]
        public void HM02_九セルと十六の橋と八つの角を重ねずに組み立てる()
        {
            H.HexGrid grid = Grid();
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(250));
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(282));
            Vector3[] vertices = grid.Mesh.vertices;
            int[] indices = grid.Mesh.triangles;
            var distinct = new HashSet<string>();
            for (int i = 0; i < indices.Length; i += 3)
            {
                Vector3 a = vertices[indices[i]], b = vertices[indices[i + 1]], c = vertices[indices[i + 2]];
                Assert.That(Vector3.Cross(b - a, c - a).y, Is.GreaterThan(0f));
                string[] points = { a.ToString("F4"), b.ToString("F4"), c.ToString("F4") };
                System.Array.Sort(points, System.StringComparer.Ordinal);
                Assert.That(distinct.Add(string.Join("/", points)), Is.True, "同じ三角形を二度作らない");
            }
        }

        [Test]
        public void HM02_赤緑青の三セルの角は三分の一ずつの色になる()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].Color = Color.red;
            grid.Cells[3].Color = Color.green;
            grid.Cells[1].Color = Color.blue;
            grid.Refresh();
            Vector3[] vertices = grid.Mesh.vertices;
            Color[] colors = grid.Mesh.colors;
            int[] indices = grid.Mesh.triangles;
            int matchingCorners = 0;
            for (int i = 0; i < indices.Length; i += 3)
            {
                Color a = colors[indices[i]], b = colors[indices[i + 1]], c = colors[indices[i + 2]];
                if (a != Color.red || b != Color.green || c != Color.blue) continue;
                Vector3 centerPosition = (vertices[indices[i]] + vertices[indices[i + 1]] + vertices[indices[i + 2]]) / 3f;
                Assert.That(centerPosition.x, Is.EqualTo(8.660254f).Within(0.00001f));
                Assert.That(centerPosition.z, Is.EqualTo(5f).Within(0.00001f));
                Color center = (a + b + c) / 3f;
                Assert.That(center.r, Is.EqualTo(1f / 3f).Within(0.000001f));
                Assert.That(center.g, Is.EqualTo(1f / 3f).Within(0.000001f));
                Assert.That(center.b, Is.EqualTo(1f / 3f).Within(0.000001f));
                matchingCorners++;
            }
            Assert.That(matchingCorners, Is.EqualTo(1), "三つのセルの接点は一枚だけ");
        }

        [Test]
        public void HM02_セルを塗り直すと橋の両端の色も更新する()
        {
            H.HexGrid grid = Grid(2, 1);
            Assert.That(grid.ColorCell(H.HexMetrics.Position(0, 0), Color.red), Is.True);
            Assert.That(grid.ColorCell(H.HexMetrics.Position(1, 0), Color.blue), Is.True);
            Vector3[] vertices = grid.Mesh.vertices;
            Color[] colors = grid.Mesh.colors;
            int bridgeVertices = 0;
            for (int i = 0; i < vertices.Length; i++)
            {
                if (Mathf.Abs(vertices[i].z - 3.75f) > 0.00001f) continue;
                if (Mathf.Abs(vertices[i].x - 6.4951906f) < 0.00001f)
                {
                    Assert.That(colors[i], Is.EqualTo(Color.red));
                    bridgeVertices++;
                }
                if (Mathf.Abs(vertices[i].x - 10.825317f) < 0.00001f)
                {
                    Assert.That(colors[i], Is.EqualTo(Color.blue));
                    bridgeVertices++;
                }
            }
            Assert.That(bridgeVertices, Is.GreaterThanOrEqualTo(2));
        }

        [Test]
        public void HM02_一セルの盤には外へ伸びる橋も三セルの角も作らない()
        {
            H.HexGrid grid = Grid(1, 1);
            Assert.That(grid.Mesh.vertexCount, Is.EqualTo(18));
            Assert.That(grid.Mesh.triangles.Length, Is.EqualTo(18));
            for (int direction = 0; direction < 6; direction++)
                Assert.That(grid.Cells[0].GetNeighbor((H.HexDirection)direction), Is.Null);
            foreach (Vector3 point in grid.Mesh.vertices)
                Assert.That(point.magnitude, Is.LessThanOrEqualTo(7.50001f));
        }
    }
}
