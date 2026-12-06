using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.Walls;

namespace UnityVerify
{
    public sealed class HexMap10Tests
    {
        GameObject owner;
        Texture2D noise;

        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 10 test");
            var grid = owner.AddComponent<H.HexGrid>();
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
        public void HM10_壁の中心を辺の中間と低い側から三分の一の高さに置く()
        {
            Assert.That(H.HexMetrics.WallLerp(new Vector3(0, 0, 0), new Vector3(4, 3, 8)),
                Is.EqualTo(new Vector3(2, 1, 4)));
            Assert.That(Vector3.Distance(H.HexMetrics.WallLerp(new Vector3(4, 3, 8), new Vector3(0, 0, 0)),
                new Vector3(2, 1, 4)), Is.LessThan(0.00001f));
            Assert.That(H.HexMetrics.WallLerp(new Vector3(0, 6, 0), new Vector3(4, 6, 8)),
                Is.EqualTo(new Vector3(2, 6, 4)));
        }

        [Test]
        public void HM10_壁の半分の厚みを地面に沿う長さ零点三七五の向きにする()
        {
            Vector3 offset = H.HexMetrics.WallThicknessOffset(Vector3.zero, new Vector3(4, 3, 0));
            Assert.That(offset, Is.EqualTo(new Vector3(0.375f, 0, 0)));
            Assert.That(H.HexMetrics.WallThicknessOffset(new Vector3(4, 3, 0), Vector3.zero), Is.EqualTo(-offset));
            Vector3 diagonal = H.HexMetrics.WallThicknessOffset(Vector3.zero, new Vector3(3, 7, 4));
            Assert.That(diagonal.x, Is.EqualTo(0.225f).Within(0.00001f));
            Assert.That(diagonal.y, Is.Zero);
            Assert.That(diagonal.z, Is.EqualTo(0.3f).Within(0.00001f));
        }

        Mesh Edge(H.HexGrid grid, bool river = false, bool road = false)
        {
            H.HexFeatureManager features = grid.Chunks[0].Features;
            features.Clear();
            var near = new H.EdgeVertices(Vector3.zero, new Vector3(0, 0, 8));
            var far = new H.EdgeVertices(new Vector3(4, 0, 0), new Vector3(4, 0, 8));
            features.AddWall(near, grid.Cells[12], far, grid.Cells[13], river, road);
            features.Apply();
            return features.WallMesh.Mesh;
        }

        [Test]
        public void HM10_一つの境界を十二枚の四角形で厚み零点七五と高さ三にする()
        {
            H.HexGrid grid = Grid();
            grid.Cells[12].Walled = true;
            Mesh wall = Edge(grid);
            Assert.That(wall.vertexCount, Is.EqualTo(48));
            Assert.That(wall.triangles.Length, Is.EqualTo(72));
            Assert.That(wall.vertices.All(vertex => vertex.x == 1.625f || vertex.x == 2.375f), Is.True);
            Assert.That(wall.vertices.Min(vertex => vertex.y), Is.Zero);
            Assert.That(wall.vertices.Max(vertex => vertex.y), Is.EqualTo(3));
            Assert.That(wall.vertices.Min(vertex => vertex.z), Is.Zero);
            Assert.That(wall.vertices.Max(vertex => vertex.z), Is.EqualTo(8));
        }

        [Test]
        public void HM10_道と川には中央四単位の門を開け両端をふさぐ()
        {
            H.HexGrid grid = Grid();
            grid.Cells[12].Walled = true;
            foreach (bool river in new[] { false, true })
            {
                Mesh wall = Edge(grid, river, !river);
                Assert.That(wall.vertexCount, Is.EqualTo(32));
                Assert.That(wall.triangles.Length, Is.EqualTo(48));
                Vector3[] vertices = wall.vertices;
                Assert.That(vertices.All(vertex => vertex.z <= 2 || vertex.z >= 6), Is.True);
                Assert.That(vertices.Count(vertex => vertex.z == 2), Is.EqualTo(10));
                Assert.That(vertices.Count(vertex => vertex.z == 6), Is.EqualTo(10));
            }
            grid.Refresh();
            Assert.That(grid.Chunks[0].Features.WallMesh.Mesh.vertexCount, Is.EqualTo(360));
            grid.Cells[12].AddRoad(H.HexDirection.E);
            grid.Flush();
            Assert.That(grid.Chunks[0].Features.WallMesh.Mesh.vertexCount, Is.EqualTo(344));
            Assert.That(grid.Chunks[0].Roads.Mesh.vertexCount, Is.GreaterThan(0));
            grid.Cells[12].RemoveRoads();
            grid.Cells[12].SetOutgoingRiver(H.HexDirection.E);
            grid.Flush();
            Assert.That(grid.Chunks[0].Features.WallMesh.Mesh.vertexCount, Is.EqualTo(344));
            Assert.That(grid.Chunks[0].Rivers.Mesh.vertexCount, Is.GreaterThan(0));
        }

        [Test]
        public void HM10_同じ壁指定と水中と崖を避け標高差一には壁を作る()
        {
            H.HexGrid grid = Grid();
            H.HexCell near = grid.Cells[12], far = grid.Cells[13];
            Assert.That(Edge(grid).vertexCount, Is.Zero);
            near.Walled = far.Walled = true;
            Assert.That(Edge(grid).vertexCount, Is.Zero);
            far.Walled = false;
            far.WaterLevel = 1;
            Assert.That(Edge(grid).vertexCount, Is.Zero);
            far.WaterLevel = 0;
            far.Elevation = 2;
            Assert.That(Edge(grid).vertexCount, Is.Zero);
            far.Elevation = 1;
            Assert.That(Edge(grid).vertexCount, Is.EqualTo(48));
            near.WaterLevel = 1;
            Assert.That(Edge(grid).vertexCount, Is.Zero);
            near.WaterLevel = 0;
            H.HexCell third = near.GetNeighbor(H.HexDirection.NE);
            H.HexFeatureManager features = grid.Chunks[0].Features;
            third.Elevation = 2;
            features.Clear();
            features.AddWall(Vector3.zero, near, new Vector3(4, 3, 0), far, new Vector3(0, 6, 4), third);
            features.Apply();
            Assert.That(features.WallMesh.Mesh.vertexCount, Is.EqualTo(11));
            Assert.That(features.WallMesh.Mesh.triangles.Length, Is.EqualTo(15));
            Assert.That(features.WallMesh.Mesh.vertices.Any(vertex => vertex == new Vector3(0, 4, 4)), Is.True);
            near.Elevation = 2;
            third.Elevation = 0;
            features.Clear();
            features.AddWall(new Vector3(0, 6, 0), near, new Vector3(4, 3, 0), far, new Vector3(0, 0, 4), third);
            features.Apply();
            Assert.That(features.WallMesh.Mesh.vertexCount, Is.EqualTo(4));
            Assert.That(features.WallMesh.Mesh.triangles.Length, Is.EqualTo(6));
        }
        [Test]
        public void HM10_壁を塗る消す保つの三つの編集で地形と密度を保つ()
        {
            H.HexGrid grid = Grid();
            H.HexMapEditor editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.ApplyColor = false;
            editor.ApplyElevation = false;
            editor.SetApplyWaterLevel(false);
            editor.ApplyUrbanLevel = editor.ApplyFarmLevel = editor.ApplyPlantLevel = false;
            H.HexCell cell = grid.Cells[12];
            cell.UrbanLevel = 2;
            editor.SetWalledMode(1);
            editor.EditCell(cell);
            Assert.That(cell.Walled, Is.True);
            editor.SetWalledMode(0);
            editor.EditCell(cell);
            Assert.That(cell.Walled, Is.True);
            editor.SetWalledMode(2);
            editor.EditCell(cell);
            Assert.That(cell.Walled, Is.False);
            Assert.That(cell.UrbanLevel, Is.EqualTo(2));
            Assert.That(cell.Elevation, Is.Zero);
            Assert.That(cell.WaterLevel, Is.Zero);
            Assert.That(cell.Color, Is.EqualTo(Color.white));
            grid.Flush();
            Assert.That(grid.Chunks[0].Features.WallMesh.Mesh.vertexCount, Is.Zero);
        }
    }
}
