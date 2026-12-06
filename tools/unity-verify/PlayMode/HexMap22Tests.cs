using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.AdvancedVision;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap22Tests
    {
        GameObject owner;
        Texture2D noise;
        H.HexGrid grid;

        [SetUp]
        public void SetUp()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 22 test");
            grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(2, 2, noiseTexture: noise);
            grid.ShaderData.ImmediateMode = true;
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        H.HexCell Cell(int column, int row = 4) => grid.Cells[column + row * grid.Width];

        [Test]
        public void HM22_半秒で赤緑が127になり重複通知でも一回分だけ進む()
        {
            H.HexCell cell = Cell(4);
            cell.TerrainTypeIndex = 4;
            grid.ShaderData.ImmediateMode = false;
            cell.IncreaseVisibility();
            cell.DecreaseVisibility();
            cell.IncreaseVisibility();
            Assert.That(grid.ShaderData.GetData(cell.Index).r, Is.Zero);
            grid.ShaderData.AdvanceTransitions(0.5f);
            Color32 halfway = grid.ShaderData.GetData(cell.Index);
            Assert.That(new[] { halfway.r, halfway.g, halfway.a }, Is.EqualTo(new byte[] { 127, 127, 4 }));
            Assert.That(cell.IsVisible && cell.IsExplored, Is.True);
            grid.ShaderData.AdvanceTransitions(0.6f);
            Color32 complete = grid.ShaderData.GetData(cell.Index);
            Assert.That(new[] { complete.r, complete.g, complete.a }, Is.EqualTo(new byte[] { 255, 255, 4 }));
            cell.DecreaseVisibility();
            grid.ShaderData.AdvanceTransitions(0.5f);
            Color32 leaving = grid.ShaderData.GetData(cell.Index);
            Assert.That(new[] { leaving.r, leaving.g, leaving.a }, Is.EqualTo(new byte[] { 128, 255, 4 }));
            grid.ShaderData.AdvanceTransitions(10f);
            grid.ShaderData.Flush();
            Color32 remembered = grid.ShaderData.Texture.GetPixels32()[cell.Index];
            Assert.That(new[] { remembered.r, remembered.g, remembered.a }, Is.EqualTo(new byte[] { 0, 255, 4 }));
        }

        [Test]
        public void HM22_見る高さ2と半径1で平地37セルまで届き水面も見る高さになる()
        {
            H.HexCell origin = Cell(4);
            var flat = grid.GetVisibleCells(origin, 1);
            Assert.That(flat.Count, Is.EqualTo(7));
            H.ListPool<H.HexCell>.Add(flat);
            origin.Elevation = 2;
            Assert.That(origin.ViewElevation, Is.EqualTo(2));
            var elevated = grid.GetVisibleCells(origin, 1);
            Assert.That(elevated.Count, Is.EqualTo(37));
            Assert.That(elevated.Contains(Cell(7)), Is.True);
            Assert.That(elevated.Contains(Cell(8)), Is.False);
            H.ListPool<H.HexCell>.Add(elevated);
            origin.WaterLevel = 3;
            Assert.That(origin.ViewElevation, Is.EqualTo(3));
            origin.Elevation = 4;
            Assert.That(origin.ViewElevation, Is.EqualTo(4));
        }

        [Test]
        public void HM22_本文の手順どおりに丘と尾根を作ると五歩先が見え尾根の向こうは記憶だけになる()
        {
            Cell(2).Elevation = 2;
            H.HexUnit unit = grid.CreateUnit(Cell(2));
            grid.Flush();
            Assert.That(Cell(7).IsVisible, Is.True);
            Assert.That(Cell(8).IsExplored, Is.False);
            Cell(6).Elevation = 2;
            grid.Flush();
            Assert.That(Cell(5).IsVisible, Is.True);
            foreach (int column in new[] { 6, 7 })
            {
                Assert.That(Cell(column).IsVisible, Is.False);
                Assert.That(Cell(column).IsExplored, Is.True);
            }
            Cell(2).Elevation = Cell(6).Elevation = 0;
            for (int row = 0; row < grid.Height; row++) Cell(5, row).Elevation = 3;
            grid.Flush();
            grid.Search.FindPath(Cell(2), Cell(4), unit);
            Assert.That(grid.Search.GoalReached, Is.True);
            unit.Location = Cell(4);
            Assert.That(Cell(3).IsVisible, Is.True);
            foreach (int column in new[] { 5, 6, 7 })
            {
                Assert.That(Cell(column).IsVisible, Is.False);
                Assert.That(Cell(column).IsExplored, Is.True);
            }
        }

        [Test]
        public void HM22_東隣の高いセルを回り込む三歩の道では東二歩先を見られない()
        {
            H.HexCell origin = Cell(4), obstacle = Cell(5), behind = Cell(6);
            Assert.That(origin.Coordinates.DistanceTo(behind.Coordinates), Is.EqualTo(2));
            var before = grid.GetVisibleCells(origin, 3);
            Assert.That(before.Contains(behind), Is.True);
            H.ListPool<H.HexCell>.Add(before);
            obstacle.Elevation = 4;
            H.HexCell detour = origin.GetNeighbor(H.HexDirection.NE).GetNeighbor(H.HexDirection.E);
            Assert.That(detour.GetNeighbor(H.HexDirection.SE), Is.SameAs(behind));
            var after = grid.GetVisibleCells(origin, 3);
            Assert.That(after.Contains(obstacle), Is.False);
            Assert.That(after.Contains(behind), Is.False);
            Assert.That(after.Contains(detour), Is.True);
            H.ListPool<H.HexCell>.Add(after);
        }

        [Test]
        public void HM22_十掛ける十の盤は内側64セルだけを探索でき外周を視界へ足しても隠れる()
        {
            Assert.That(grid.Cells.Count(cell => cell.Explorable), Is.EqualTo(64));
            var visible = grid.GetVisibleCells(Cell(4), 100);
            Assert.That(visible.Count, Is.EqualTo(64));
            Assert.That(visible.All(cell => cell.Explorable), Is.True);
            H.ListPool<H.HexCell>.Add(visible);
            H.HexCell border = Cell(0);
            Assert.That(border.Explorable, Is.False);
            border.IncreaseVisibility();
            Assert.That(border.IsVisible, Is.False);
            Assert.That(border.IsExplored, Is.False);
            Assert.That(grid.ShaderData.GetData(border.Index).r, Is.Zero);
            Assert.That(grid.ShaderData.GetData(border.Index).g, Is.Zero);
            border.DecreaseVisibility();
        }

        [Test]
        public void HM22_標高変更後に二体の視界を数え直し最後に両方消しても人数が残らない()
        {
            H.HexUnit first = grid.CreateUnit(Cell(4)), second = grid.CreateUnit(Cell(5));
            H.HexCell target = Cell(8);
            Assert.That(target.VisibilityCount, Is.EqualTo(1));
            first.Location.Elevation = 2;
            grid.Flush();
            Assert.That(target.VisibilityCount, Is.EqualTo(2));
            target.Elevation = 6;
            grid.Flush();
            Assert.That(target.VisibilityCount, Is.Zero);
            Assert.That(target.IsExplored, Is.True);
            first.Die();
            second.Die();
            Assert.That(grid.Cells.All(cell => cell.VisibilityCount == 0), Is.True);
        }

        [Test]
        public void HM22_移動途中に視界を数え直すと予約先ではなく通過中のセルを中心にする()
        {
            H.HexUnit unit = grid.CreateUnit(Cell(3), 90f);
            unit.TravelPaused = true;
            // The whole route is known before ordering travel, including the last cell.
            Cell(7).IncreaseVisibility();
            Cell(7).DecreaseVisibility();
            unit.Travel(Enumerable.Range(3, 5).Select(column => Cell(column)).ToArray());
            unit.AdvanceTravel(unit.RotationDuration + 0.125f);
            Assert.That(unit.Location, Is.SameAs(Cell(7)));
            Assert.That(unit.VisionLocation, Is.SameAs(Cell(4)));
            grid.ResetVisibility();
            var visible = grid.GetVisibleCells(Cell(4), 3);
            foreach (H.HexCell cell in grid.Cells)
                Assert.That(cell.VisibilityCount, Is.EqualTo(visible.Contains(cell) ? 1 : 0), cell.Coordinates.ToString());
            H.ListPool<H.HexCell>.Add(visible);
            unit.AdvanceTravel(10f);
            unit.Die();
            Assert.That(grid.Cells.All(cell => cell.VisibilityCount == 0), Is.True);
        }
    }
}
