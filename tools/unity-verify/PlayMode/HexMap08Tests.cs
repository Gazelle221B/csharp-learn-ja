using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.Water;

namespace UnityVerify
{
    public sealed class HexMap08Tests
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 08 test");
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
        public void HM08_水位二は水面四点五で同じ標高は水没しない()
        {
            H.HexCell cell = Grid().Cells[12];
            cell.WaterLevel = 2;
            Assert.That(cell.IsUnderwater, Is.True);
            Assert.That(cell.WaterSurfaceY, Is.EqualTo(4.5f));
            cell.Elevation = 2;
            Assert.That(cell.IsUnderwater, Is.False);
            Assert.That(H.HexMetrics.GetFirstWaterCorner(H.HexDirection.NE), Is.EqualTo(new Vector3(0, 0, 6)));
            Assert.That(H.HexMetrics.GetWaterBridge(H.HexDirection.E).x, Is.EqualTo(6.928203f).Within(0.00001f));
        }
        [Test]
        public void HM08_一セルの湖は水面二十四枚と岸五十四枚を高さ四点五で作る()
        {
            H.HexGrid grid = Grid();
            foreach (H.HexCell cell in grid.Cells) cell.Elevation = 2;
            grid.Cells[12].Elevation = 0;
            grid.Cells[12].WaterLevel = 2;
            grid.Flush();
            H.HexGridChunk chunk = grid.Chunks[0];
            Assert.That(chunk.Water.Mesh.vertexCount, Is.EqualTo(72));
            Assert.That(chunk.Water.Mesh.triangles.Length, Is.EqualTo(72));
            Assert.That(chunk.WaterShore.Mesh.vertexCount, Is.EqualTo(114));
            Assert.That(chunk.WaterShore.Mesh.triangles.Length, Is.EqualTo(162));
            Assert.That(chunk.Water.Mesh.vertices.All(p => p.y == 4.5f), Is.True);
            Assert.That(chunk.WaterShore.Mesh.uv.Count(uv => uv.y == 1), Is.EqualTo(60));
            Assert.That(chunk.Estuaries.Mesh.vertexCount, Is.Zero);
            grid.Cells[12].WaterLevel = 0;
            grid.Flush();
            Assert.That(chunk.Water.Mesh.vertexCount, Is.Zero);
            Assert.That(chunk.WaterShore.Mesh.vertexCount, Is.Zero);
        }
        [Test]
        public void HM08_水没した川の水面を作らず川底と道路の記録は保つ()
        {
            H.HexGrid grid = Grid();
            grid.Cells[0].SetOutgoingRiver(H.HexDirection.E);
            grid.Cells[12].AddRoad(H.HexDirection.E);
            foreach (H.HexCell cell in grid.Cells) cell.WaterLevel = 2;
            grid.Flush();
            Assert.That(grid.Chunks[0].Rivers.Mesh.vertexCount, Is.Zero);
            Assert.That(grid.Cells[0].HasOutgoingRiver, Is.True);
            Assert.That(grid.Cells[12].HasRoadThroughEdge(H.HexDirection.E), Is.True);
            Assert.That(grid.Chunks[0].Terrain.Mesh.vertices.Any(p => p.y == -5.25f), Is.True);
            Assert.That(grid.Chunks[0].Water.Mesh.vertexCount, Is.GreaterThan(450));
        }
        [Test]
        public void HM08_河口五枚の二組のUVが流入と流出で反転する()
        {
            H.HexGrid grid = Grid();
            foreach (H.HexCell cell in grid.Cells) cell.Elevation = 2;
            H.HexCell lake = grid.Cells[12];
            H.HexCell bank = lake.GetNeighbor(H.HexDirection.E);
            lake.Elevation = 0;
            lake.WaterLevel = 2;
            bank.SetOutgoingRiver(H.HexDirection.W);
            grid.Flush();
            Mesh estuary = grid.Chunks[0].Estuaries.Mesh;
            Assert.That(estuary.vertexCount, Is.EqualTo(11));
            Assert.That(estuary.triangles.Length, Is.EqualTo(15));
            Assert.That(estuary.uv.Length, Is.EqualTo(11));
            Assert.That(estuary.uv2[0], Is.EqualTo(new Vector2(1.5f, 1)));
            Assert.That(estuary.uv2[4], Is.EqualTo(new Vector2(0.5f, 1.1f)));
            lake.SetOutgoingRiver(H.HexDirection.E);
            grid.Flush();
            Assert.That(estuary.uv2[0], Is.EqualTo(new Vector2(-0.5f, -0.2f)));
            Assert.That(estuary.uv2[4], Is.EqualTo(new Vector2(0.5f, -0.3f)));
            lake.WaterLevel = 1;
            Assert.That(lake.HasRiver, Is.False);
            Assert.That(bank.HasRiver, Is.False);
        }
        [Test]
        public void HM08_滝の下二頂点を湖の高さに切り上げ両方向から同じ面を作る()
        {
            H.HexGrid grid = Grid();
            foreach (bool reversed in new[] { false, true })
            {
                foreach (H.HexCell cell in grid.Cells) { cell.RemoveRiver(); cell.WaterLevel = 0; cell.Elevation = 0; }
                H.HexCell left = grid.Cells[12], right = grid.Cells[13];
                H.HexCell source = reversed ? right : left;
                H.HexCell lake = reversed ? left : right;
                source.Elevation = 4;
                lake.WaterLevel = 2;
                source.SetOutgoingRiver(reversed ? H.HexDirection.W : H.HexDirection.E);
                grid.Flush();
                Mesh river = grid.Chunks[0].Rivers.Mesh;
                Assert.That(river.vertexCount, Is.EqualTo(11));
                Assert.That(river.vertices.Count(p => p.y == 4.5f), Is.EqualTo(2));
                Assert.That(river.vertices.Count(p => p.y == 10.5f), Is.EqualTo(9));
                Assert.That(river.vertices.All(p => p.y >= 4.5f), Is.True);
            }
        }
        [Test]
        public void HM08_水位だけの編集で標高と色を保ち適用を外すと水位を保つ()
        {
            H.HexGrid grid = Grid();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.ApplyColor = false;
            editor.ApplyElevation = false;
            editor.SetWaterLevel(3);
            editor.EditCell(grid.Cells[12]);
            Assert.That(grid.Cells[12].WaterLevel, Is.EqualTo(3));
            Assert.That(grid.Cells[12].Elevation, Is.Zero);
            Assert.That(grid.Cells[12].Color, Is.EqualTo(Color.white));
            editor.SetApplyWaterLevel(false);
            editor.SetWaterLevel(1);
            editor.EditCell(grid.Cells[12]);
            Assert.That(grid.Cells[12].WaterLevel, Is.EqualTo(3));
            var slider = owner.transform.Find("Palette/Water level").GetComponent<UnityEngine.UI.Slider>();
            Assert.That(slider.value, Is.EqualTo(1));
        }
    }
}
