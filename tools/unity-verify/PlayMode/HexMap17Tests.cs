using System.Linq;
using NUnit.Framework;
using UnityEngine;
using H = CSharpLearn.HexMap.LimitedMovement;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap17Tests
    {
        GameObject owner;
        Texture2D noise;

        [SetUp]
        public void SetUp()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 17 test");
        }

        H.HexGrid Grid(int chunks = 1)
        {
            var grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(chunks, chunks, noiseTexture: noise);
            return grid;
        }

        static H.HexCell Cell(H.HexGrid grid, int column, int row = 2) => grid.Cells[column + row * grid.Width];

        static void IsolateRow(H.HexGrid grid)
        {
            foreach (H.HexCell cell in grid.Cells) cell.WaterLevel = 1;
            for (int column = 0; column < grid.Width; column++) Cell(grid, column).WaterLevel = 0;
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        [Test]
        public void HM17_移動枠24では費用20の次に残り4を捨てて29と34で進む()
        {
            H.HexGrid grid = Grid(2);
            IsolateRow(grid);
            grid.Search.FindPath(Cell(grid, 0), Cell(grid, 6), 24);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(Enumerable.Range(0, 7).Select(column => Cell(grid, column).Distance),
                Is.EqualTo(new[] { 0, 5, 10, 15, 20, 29, 34 }));
            Assert.That(grid.Search.GetPath(), Is.EqualTo(Enumerable.Range(0, 7).Select(column => Cell(grid, column))));
            Assert.That(grid.Search.MovementSpeed, Is.EqualTo(24));
        }

        [Test]
        public void HM17_移動枠10を使い切るセルを前のターンに含め次は15へ進む()
        {
            H.HexGrid grid = Grid();
            IsolateRow(grid);
            grid.Search.FindPath(Cell(grid, 0), Cell(grid, 4), 10);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(Enumerable.Range(0, 5).Select(column => Cell(grid, column).Distance),
                Is.EqualTo(new[] { 0, 5, 10, 15, 20 }));
            Assert.That((Cell(grid, 2).Distance - 1) / 10, Is.Zero);
            Assert.That((Cell(grid, 3).Distance - 1) / 10, Is.EqualTo(1));
        }

        [Test]
        public void HM17_坂と飾りの費用16は移動枠15では入れず16なら入れる()
        {
            H.HexGrid grid = Grid();
            foreach (H.HexCell cell in grid.Cells) cell.WaterLevel = 1;
            H.HexCell start = Cell(grid, 1), goal = Cell(grid, 2);
            start.WaterLevel = goal.WaterLevel = 0;
            goal.Elevation = 1;
            goal.UrbanLevel = 1;
            goal.FarmLevel = 2;
            goal.PlantLevel = 3;
            grid.Search.FindPath(start, goal, 15);
            Assert.That(grid.Search.GoalReached, Is.False);
            Assert.That(grid.Search.GetPath(), Is.Empty);
            grid.Search.FindPath(start, goal, 16);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(goal.Distance, Is.EqualTo(16));
        }

        [Test]
        public void HM17_探索の番号を2進め未訪問セルの距離を消さずに別の道筋を探す()
        {
            H.HexGrid grid = Grid();
            H.HexCell untouched = Cell(grid, 4, 4);
            untouched.Distance = 137;
            grid.Search.FindPath(Cell(grid, 0), Cell(grid, 1), 24);
            int phase = grid.Search.SearchPhase;
            Assert.That(untouched.SearchPhase, Is.Zero);
            Assert.That(untouched.Distance, Is.EqualTo(137));
            grid.Search.FindPath(Cell(grid, 1), Cell(grid, 0), 24);
            Assert.That(grid.Search.SearchPhase, Is.EqualTo(phase + 2));
            Assert.That(Cell(grid, 0).Distance, Is.EqualTo(5));
            Assert.That(Cell(grid, 0).PathFrom, Is.SameAs(Cell(grid, 1)));
            Assert.That(grid.Search.SettledCells.Distinct().Count(), Is.EqualTo(grid.Search.SettledCells.Count));
            Assert.That(untouched.Distance, Is.EqualTo(137));
        }

        [Test]
        public void HM17_到達不能な目的地への再探索とClearで前の道筋を返さない()
        {
            H.HexGrid grid = Grid();
            H.HexCell start = Cell(grid, 1), goal = Cell(grid, 3);
            grid.Search.FindPath(start, goal, 24);
            Assert.That(grid.Search.GetPath().Count, Is.EqualTo(3));
            goal.WaterLevel = 1;
            grid.Search.FindPath(start, goal, 24);
            Assert.That(grid.Search.GoalReached, Is.False);
            Assert.That(grid.Search.GetPath(), Is.Empty);
            grid.Search.Clear();
            Assert.That(grid.Search.StartCell, Is.Null);
            Assert.That(grid.Search.GoalCell, Is.Null);
            Assert.That(grid.Search.GetPath(), Is.Empty);
        }

        [Test]
        public void HM17_道路は壁の門を費用1で通り移動枠3の次は4になる()
        {
            H.HexGrid grid = Grid();
            IsolateRow(grid);
            Cell(grid, 2).Walled = true;
            for (int column = 0; column < 4; column++) Cell(grid, column).AddRoad(H.HexDirection.E);
            grid.Search.FindPath(Cell(grid, 0), Cell(grid, 4), 3);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(Enumerable.Range(0, 5).Select(column => Cell(grid, column).Distance),
                Is.EqualTo(new[] { 0, 1, 2, 3, 4 }));
        }
    }
}
