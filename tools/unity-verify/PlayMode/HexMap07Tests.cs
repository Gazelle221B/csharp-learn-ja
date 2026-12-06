using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.Roads;

namespace UnityVerify
{
    public sealed class HexMap07Tests
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 07 test");
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(1, 1, null, noise);
            return grid;
        }
        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }
        [Test]
        public void HM07_六方向の道路を両端に記録し反対側からの削除も伝える()
        {
            H.HexCell center = Grid().Cells[12];
            for (H.HexDirection d = H.HexDirection.NE; d <= H.HexDirection.NW; d++)
            {
                center.AddRoad(d);
                Assert.That(center.HasRoadThroughEdge(d), Is.True);
                H.HexDirection reverse = (H.HexDirection)(((int)d + 3) % 6);
                Assert.That(center.GetNeighbor(d).HasRoadThroughEdge(reverse), Is.True);
            }
            Assert.That(center.HasRoads, Is.True);
            center.GetNeighbor(H.HexDirection.E).RemoveRoads();
            Assert.That(center.HasRoadThroughEdge(H.HexDirection.E), Is.False);
            center.RemoveRoads();
            Assert.That(center.HasRoads, Is.False);
            for (H.HexDirection d = H.HexDirection.NE; d <= H.HexDirection.NW; d++)
                Assert.That(center.GetNeighbor(d).HasRoads, Is.False);
        }
        [Test]
        public void HM07_盤外と標高差二を拒み標高差一を通した道路を崖への編集で消す()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = grid.Cells[0], target = grid.Cells[1];
            source.AddRoad(H.HexDirection.W);
            Assert.That(source.HasRoads, Is.False);
            target.Elevation = 2;
            source.AddRoad(H.HexDirection.E);
            Assert.That(source.HasRoads, Is.False);
            target.Elevation = 1;
            source.AddRoad(H.HexDirection.E);
            Assert.That(source.GetElevationDifference(H.HexDirection.E), Is.EqualTo(1));
            Assert.That(target.HasRoadThroughEdge(H.HexDirection.W), Is.True);
            target.Elevation = 2;
            Assert.That(source.HasRoads, Is.False);
            Assert.That(target.HasRoads, Is.False);
        }
        [Test]
        public void HM07_川で道路の両端が消え同じ辺へ道路を追加できない()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = grid.Cells[0], target = grid.Cells[1];
            source.AddRoad(H.HexDirection.E);
            source.SetOutgoingRiver(H.HexDirection.E);
            Assert.That(source.HasRoads, Is.False);
            Assert.That(target.HasRoads, Is.False);
            source.AddRoad(H.HexDirection.E);
            Assert.That(source.HasRoads, Is.False);
            source.RemoveRiver();
            source.AddRoad(H.HexDirection.E);
            Assert.That(source.HasRoads, Is.True);
            Assert.That(target.HasRoadThroughEdge(H.HexDirection.W), Is.True);
        }
        [Test]
        public void HM07_道路の補間率と半径八の辺から具体的な中間座標を求める()
        {
            H.HexCell center = Grid().Cells[12];
            center.AddRoad(H.HexDirection.E);
            Assert.That(H.HexGridChunk.GetRoadInterpolators(H.HexDirection.E, center), Is.EqualTo(new Vector2(0.5f, 0.5f)));
            Assert.That(H.HexGridChunk.GetRoadInterpolators(H.HexDirection.NE, center), Is.EqualTo(new Vector2(0.25f, 0.5f)));
            Assert.That(H.HexGridChunk.GetRoadInterpolators(H.HexDirection.W, center), Is.EqualTo(new Vector2(0.25f, 0.25f)));
            Vector3 left = Vector3.Lerp(Vector3.zero, H.HexMetrics.GetFirstSolidCorner(H.HexDirection.E), 0.5f);
            Assert.That(left.x, Is.EqualTo(3.4641016f).Within(0.00001f));
            Assert.That(left.z, Is.EqualTo(2f));
            center.RemoveRoads();
            H.HexGrid grid = center.GetComponentInParent<H.HexGrid>();
            center.GetNeighbor(H.HexDirection.W).SetOutgoingRiver(H.HexDirection.E);
            center.SetOutgoingRiver(H.HexDirection.E);
            center.AddRoad(H.HexDirection.NE);
            grid.Flush();
            // One bank has a road. The opposite bank must produce no isolated road patch.
            Assert.That(grid.Chunks[0].Roads.Mesh.vertexCount, Is.EqualTo(60));
            Assert.That(grid.Chunks[0].Roads.Mesh.triangles.Length, Is.EqualTo(72));
        }
        [Test]
        public void HM07_平地一接続の六十六頂点二十六枚を段々で九十八頂点四十二枚に増やす()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].AddRoad(H.HexDirection.E);
            grid.Flush();
            Mesh road = grid.Chunks[0].Roads.Mesh;
            Assert.That(road.vertexCount, Is.EqualTo(66));
            Assert.That(road.triangles.Length, Is.EqualTo(78));
            Assert.That(road.uv.Length, Is.EqualTo(66));
            Assert.That(road.uv.All(uv => (uv.x == 0 || uv.x == 1) && uv.y == 0), Is.True);
            Assert.That(road.vertices.All(vertex => vertex.y == 0), Is.True);
            Assert.That(grid.Chunks[0].Roads.GetComponent<MeshCollider>(), Is.Null);
            grid.Cells[1].Elevation = 1;
            grid.Flush();
            Assert.That(road.vertexCount, Is.EqualTo(98));
            Assert.That(road.triangles.Length, Is.EqualTo(126));
            Assert.That(road.vertices.Any(vertex => Mathf.Abs(vertex.y - 1f) < 0.00001f), Is.True);
            grid.Cells[0].RemoveRoads();
            grid.Flush();
            Assert.That(road.vertexCount, Is.Zero);
        }
        [Test]
        public void HM07_隣へのドラッグだけ道路を足し削除モードと落ち着いたパレットを反映する()
        {
            H.HexGrid grid = Grid();
            H.HexMapEditor editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.ApplyElevation = false;
            editor.SetRoadMode(1);
            editor.DragEdit(grid.Cells[0], grid.Cells[2]);
            Assert.That(grid.Cells[0].HasRoads, Is.False);
            editor.DragEdit(grid.Cells[0], grid.Cells[1]);
            Assert.That(grid.Cells[0].HasRoadThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(grid.Cells[1].HasRoadThroughEdge(H.HexDirection.W), Is.True);
            Assert.That(grid.Cells[1].Color, Is.EqualTo(new Color(0.80f, 0.62f, 0.24f)));
            Assert.That(owner.transform.Find("Palette/Color 1").GetComponent<UnityEngine.UI.Image>().color, Is.EqualTo(grid.Cells[1].Color));
            Assert.That(owner.transform.Find("Palette/Road: Add"), Is.Not.Null);
            editor.SetRoadMode(2);
            editor.DragEdit(null, grid.Cells[1]);
            Assert.That(grid.Cells[0].HasRoads, Is.False);
            Assert.That(grid.Cells[1].HasRoads, Is.False);
        }
    }
}
