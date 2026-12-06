using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.Rivers;

namespace UnityVerify
{
    public sealed class HexMap06Tests
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid Grid()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 06 test");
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
        public void HM06_川の両端を逆向きの記録で結び流出口を変えると旧流入口を消す()
        {
            H.HexGrid grid = Grid();
            H.HexCell center = grid.Cells[12];
            H.HexCell east = center.GetNeighbor(H.HexDirection.E);
            H.HexCell north = center.GetNeighbor(H.HexDirection.NE);
            center.SetOutgoingRiver(H.HexDirection.E);
            Assert.That(center.HasOutgoingRiver, Is.True);
            Assert.That(center.OutgoingRiver, Is.EqualTo(H.HexDirection.E));
            Assert.That(east.HasIncomingRiver, Is.True);
            Assert.That(east.IncomingRiver, Is.EqualTo(H.HexDirection.W));
            center.SetOutgoingRiver(H.HexDirection.NE);
            Assert.That(east.HasIncomingRiver, Is.False);
            Assert.That(north.HasIncomingRiver, Is.True);
            Assert.That(north.IncomingRiver, Is.EqualTo(H.HexDirection.SW));
            north.RemoveRiver();
            Assert.That(center.HasRiver, Is.False);
            Assert.That(north.HasRiver, Is.False);
        }
        [Test]
        public void HM06_上りと盤外への川を拒み標高変更で流れなくなった両端を消す()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = grid.Cells[0];
            H.HexCell target = grid.Cells[1];
            source.SetOutgoingRiver(H.HexDirection.W);
            Assert.That(source.HasRiver, Is.False);
            target.Elevation = 1;
            source.SetOutgoingRiver(H.HexDirection.E);
            Assert.That(source.HasRiver, Is.False);
            source.Elevation = 2;
            source.SetOutgoingRiver(H.HexDirection.E);
            Assert.That(target.HasIncomingRiver, Is.True);
            target.Elevation = 3;
            Assert.That(source.HasOutgoingRiver, Is.False);
            Assert.That(target.HasIncomingRiver, Is.False);
            source.Elevation = 4;
            source.SetOutgoingRiver(H.HexDirection.E);
            source.Elevation = 2;
            Assert.That(source.HasRiver, Is.False);
            Assert.That(target.HasRiver, Is.False);
        }
        [Test]
        public void HM06_辺の五点を四等分し標高二の川底〇点七五と水面四点五を得る()
        {
            var edge = new H.EdgeVertices(Vector3.zero, new Vector3(12, 0, 0));
            Assert.That(edge.V1.x, Is.EqualTo(0));
            Assert.That(edge.V2.x, Is.EqualTo(3));
            Assert.That(edge.V3.x, Is.EqualTo(6));
            Assert.That(edge.V4.x, Is.EqualTo(9));
            Assert.That(edge.V5.x, Is.EqualTo(12));
            var middle = new H.EdgeVertices(Vector3.zero, new Vector3(12, 0, 0), 1f / 6f);
            Assert.That(middle.V2.x, Is.EqualTo(2));
            Assert.That(middle.V4.x, Is.EqualTo(10));
            H.HexCell cell = Grid().Cells[0];
            cell.Elevation = 2;
            Assert.That(cell.StreamBedY, Is.EqualTo(0.75f));
            Assert.That(cell.RiverSurfaceY, Is.EqualTo(4.5f));
        }
        [Test]
        public void HM06_一接続の水面は十八頂点八枚で流入口のUVを逆にする()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = grid.Cells[0];
            cell.SetOutgoingRiver(H.HexDirection.E);
            grid.Flush();
            Mesh water = grid.Chunks[0].Rivers.Mesh;
            Assert.That(water.vertexCount, Is.EqualTo(18));
            Assert.That(water.triangles.Length, Is.EqualTo(24));
            Assert.That(water.uv.Length, Is.EqualTo(18));
            Assert.That(water.vertices.All(p => Mathf.Abs(p.y + 1.5f) < 0.00001f), Is.True);
            // First outgoing half starts at V=.6. Its connection starts at .8.
            Assert.That(water.uv[0], Is.EqualTo(new Vector2(0, 0.6f)));
            Assert.That(water.uv[7], Is.EqualTo(new Vector2(0, 0.8f)));
            // The last four vertices belong to the incoming half, with U reversed.
            Assert.That(water.uv[11].x, Is.EqualTo(1));
            Assert.That(water.uv[11].y, Is.EqualTo(0.2f).Within(0.00001f));
            Assert.That(grid.Chunks[0].Terrain.Mesh.vertices.Any(p => Mathf.Abs(p.y + 5.25f) < 0.00001f), Is.True);
            Assert.That(grid.Chunks[0].Rivers.GetComponent<MeshCollider>(), Is.Null);
        }
        [Test]
        public void HM06_直進と二種類の曲がりで水面が増え削除時には空に戻る()
        {
            H.HexGrid grid = Grid();
            H.HexCell center = grid.Cells[12];
            H.HexCell upstream = center.GetNeighbor(H.HexDirection.W);
            upstream.SetOutgoingRiver(H.HexDirection.E);
            foreach (H.HexDirection direction in new[] { H.HexDirection.E, H.HexDirection.NE, H.HexDirection.NW })
            {
                center.SetOutgoingRiver(direction);
                grid.Flush();
                Assert.That(center.HasRiverBeginOrEnd, Is.False);
                Mesh water = grid.Chunks[0].Rivers.Mesh;
                Assert.That(water.vertexCount, Is.EqualTo(38));
                Assert.That(water.triangles.Length, Is.EqualTo(54));
                Assert.That(water.uv.Length, Is.EqualTo(water.vertexCount));
                Assert.That(water.vertices.All(p => !float.IsNaN(p.x)), Is.True);
            }
            center.RemoveRiver();
            grid.Flush();
            Assert.That(grid.Chunks[0].Rivers.Mesh.vertexCount, Is.Zero);
        }
        [Test]
        public void HM06_隣セルへのドラッグだけ川を追加し削除モードは両端を消す()
        {
            H.HexGrid grid = Grid();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.SelectColor(0);
            editor.ApplyElevation = false;
            editor.SetRiverMode(1);
            editor.DragEdit(grid.Cells[0], grid.Cells[2]);
            Assert.That(grid.Cells[0].HasRiver, Is.False);
            editor.DragEdit(grid.Cells[0], grid.Cells[1]);
            Assert.That(grid.Cells[0].HasOutgoingRiver, Is.True);
            Assert.That(grid.Cells[1].HasIncomingRiver, Is.True);
            var swatch = owner.transform.Find("Palette/Color 1").GetComponent<UnityEngine.UI.Image>();
            Assert.That(swatch.color, Is.EqualTo(H.HexMapEditor.Palette[0]));
            Assert.That(grid.Cells[1].Color, Is.EqualTo(swatch.color));
            editor.SetRiverMode(2);
            editor.DragEdit(null, grid.Cells[1]);
            Assert.That(grid.Cells[0].HasRiver, Is.False);
            Assert.That(grid.Cells[1].HasRiver, Is.False);
        }
    }
}
