using System.Collections;
using System.Linq;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using H = CSharpLearn.HexMap.Distances;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap15Tests
    {
        GameObject owner;
        Texture2D noise;

        [SetUp]
        public void SetUp()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 15 test");
        }

        H.HexGrid Grid(int chunks = 1)
        {
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(chunks, chunks, noiseTexture: noise);
            return grid;
        }

        static H.HexCell Cell(H.HexGrid grid, int column, int row) => grid.Cells[column + row * grid.Width];

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        [Test]
        public void HM15_立方体座標の差を半分にしてセルへ距離4を表示する()
        {
            H.HexGrid grid = Grid(2);
            H.HexCell source = Cell(grid, 3, 4);
            H.HexCell target = Cell(grid, 7, 4);
            Assert.That(source.Coordinates.ToString(), Is.EqualTo("(1, -5, 4)"));
            Assert.That(target.Coordinates.ToString(), Is.EqualTo("(5, -9, 4)"));
            Assert.That(source.Coordinates.DistanceTo(target.Coordinates), Is.EqualTo(4));
            grid.Search.MeasureDirectly(source, false);
            Assert.That(source.Distance, Is.Zero);
            Assert.That(target.Distance, Is.EqualTo(4));
        }

        [Test]
        public void HM15_水の縦列を避ける幅優先探索は4歩の場所へ7歩で着く()
        {
            H.HexGrid grid = Grid(2);
            for (int row = 2; row <= 6; row++) Cell(grid, 5, row).WaterLevel = 1;
            grid.Search.FindStepsTo(Cell(grid, 3, 4), false);
            Assert.That(Cell(grid, 7, 4).Distance, Is.EqualTo(7));
            Assert.That(Cell(grid, 5, 4).Distance, Is.EqualTo(int.MaxValue));
            int[] settledDistances = grid.Search.SettledCells.Select(cell => cell.Distance).ToArray();
            Assert.That(settledDistances, Is.Ordered);
            Assert.That(grid.Search.SettledCells.Distinct().Count(), Is.EqualTo(grid.Search.SettledCells.Count));
        }

        [Test]
        public void HM15_坂10に到着先の街1農場2植物3を足して16を払う()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = Cell(grid, 1, 2);
            H.HexCell target = source.GetNeighbor(H.HexDirection.E);
            target.Elevation = 1;
            target.UrbanLevel = 1;
            target.FarmLevel = 2;
            target.PlantLevel = 3;
            grid.Search.FindDistancesTo(source, false);
            Assert.That(target.Distance, Is.EqualTo(16));
        }

        [Test]
        public void HM15_門を通る道路二辺が先に見つけた直進費用5を2へ直す()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = Cell(grid, 1, 2);
            H.HexCell target = source.GetNeighbor(H.HexDirection.E);
            H.HexCell gate = source.GetNeighbor(H.HexDirection.NE);
            gate.Walled = true;
            gate.PlantLevel = 3;
            source.AddRoad(H.HexDirection.NE);
            gate.AddRoad(H.HexDirection.SE);
            grid.Search.FindDistancesTo(source, false);
            Assert.That(target.Distance, Is.EqualTo(2));
            Assert.That(grid.Search.SettledCells.Take(3), Is.EqualTo(new[] { source, gate, target }));
        }

        [Test]
        public void HM15_水中と孤立した崖と門のない壁は未到達のまま残す()
        {
            H.HexGrid grid = Grid();
            H.HexCell water = Cell(grid, 1, 1);
            H.HexCell cliff = Cell(grid, 3, 1);
            H.HexCell wall = Cell(grid, 3, 3);
            water.WaterLevel = 1;
            cliff.Elevation = 3;
            wall.Walled = true;
            grid.Search.FindDistancesTo(Cell(grid, 1, 3), false);
            Assert.That(new[] { water.Distance, cliff.Distance, wall.Distance },
                Is.EqualTo(new[] { int.MaxValue, int.MaxValue, int.MaxValue }));
        }

        [UnityTest]
        public IEnumerator HM15_探索中に盤を作り直すと古い探索を止めて新しい距離を守る()
        {
            H.HexGrid grid = Grid(2);
            grid.Search.FindDistancesTo(Cell(grid, 3, 4));
            yield return null;
            Assert.That(grid.CreateMap(5, 5), Is.True);
            grid.Search.FindDistancesTo(Cell(grid, 1, 2), false);
            int[] distances = grid.Cells.Select(cell => cell.Distance).ToArray();
            yield return null;
            yield return null;
            Assert.That(grid.Search.IsSearching, Is.False);
            Assert.That(grid.Cells.Select(cell => cell.Distance), Is.EqualTo(distances));
            Assert.That(Cell(grid, 2, 2).Distance, Is.EqualTo(5));
        }
    }
}
