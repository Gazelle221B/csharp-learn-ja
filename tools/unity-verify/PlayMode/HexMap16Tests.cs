using System.Collections;
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using TMPro;
using UnityEngine;
using UnityEngine.TestTools;
using UnityEngine.UI;
using H = CSharpLearn.HexMap.Pathfinding;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public sealed class HexMap16Tests
    {
        GameObject owner;
        Texture2D noise;

        [SetUp]
        public void SetUp()
        {
            noise = new Texture2D(1, 1, TextureFormat.RGBAFloat, false, true);
            noise.SetPixel(0, 0, new Color(0.5f, 0.5f, 0.5f, 0.5f));
            noise.Apply();
            owner = new GameObject("Hex Map 16 test");
        }

        H.HexGrid Grid(int chunks = 1)
        {
            H.HexGrid grid = owner.AddComponent<H.HexGrid>();
            grid.Initialize(chunks, chunks, noiseTexture: noise);
            return grid;
        }

        static H.HexCell Cell(H.HexGrid grid, int column, int row) => grid.Cells[column + row * grid.Width];

        static void Road(H.HexCell from, H.HexCell to)
        {
            for (H.HexDirection direction = H.HexDirection.NE; direction <= H.HexDirection.NW; direction++)
                if (from.GetNeighbor(direction) == to)
                {
                    from.AddRoad(direction);
                    Assert.That(from.HasRoadThroughEdge(direction), Is.True);
                    return;
                }
            Assert.Fail("The fixture road must join neighboring cells.");
        }

        [TearDown]
        public void TearDown()
        {
            if (owner != null) Object.DestroyImmediate(owner);
            if (noise != null) Object.DestroyImmediate(noise);
            H.HexMetrics.NoiseSource = null;
        }

        [Test]
        public void HM16_直進20より安い六本の道路を選び前のセルを順にたどれる()
        {
            H.HexGrid grid = Grid(2);
            H.HexCell[] route = {
                Cell(grid, 3, 4), Cell(grid, 3, 5), Cell(grid, 4, 5), Cell(grid, 5, 5),
                Cell(grid, 6, 5), Cell(grid, 7, 5), Cell(grid, 7, 4)
            };
            for (int i = 1; i < route.Length; i++) Road(route[i - 1], route[i]);
            grid.Search.FindPath(route[0], route[route.Length - 1], false);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(route[route.Length - 1].Distance, Is.EqualTo(6));
            var backwards = new List<H.HexCell>();
            for (H.HexCell cell = route[route.Length - 1]; cell != null && backwards.Count <= route.Length; cell = cell.PathFrom)
                backwards.Add(cell);
            Assert.That(backwards, Is.EqualTo(route.Reverse()));
            Assert.That(route[1].SearchHeuristic, Is.EqualTo(4));
            Assert.That(route[1].SearchPriority, Is.EqualTo(5));
        }

        [Test]
        public void HM16_到達できない目的地へ探し直すと以前の道筋を消す()
        {
            H.HexGrid grid = Grid();
            H.HexCell source = Cell(grid, 1, 2);
            H.HexCell goal = Cell(grid, 3, 2);
            grid.Search.FindPath(source, goal, false);
            Assert.That(grid.Search.GoalReached, Is.True);
            goal.WaterLevel = 1;
            grid.Search.FindPath(source, goal, false);
            Assert.That(grid.Search.GoalReached, Is.False);
            Assert.That(goal.Distance, Is.EqualTo(int.MaxValue));
            Assert.That(goal.PathFrom, Is.Null);
        }

        [Test]
        public void HM16_出発点と目的地が同じなら費用0で終える()
        {
            H.HexGrid grid = Grid();
            H.HexCell cell = Cell(grid, 2, 2);
            grid.Search.FindPath(cell, cell, false);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(cell.Distance, Is.Zero);
            Assert.That(cell.PathFrom, Is.Null);
            Assert.That(grid.Search.SettledCells, Is.EqualTo(new[] { cell }));
        }

        [Test]
        public void HM16_棚8の鎖からBを外して棚5へ移すとBDACの順で取り出す()
        {
            H.HexGrid grid = Grid();
            H.HexCell a = grid.Cells[0], b = grid.Cells[1], c = grid.Cells[2], d = grid.Cells[3];
            a.Distance = b.Distance = c.Distance = 5;
            d.Distance = 2;
            a.SearchHeuristic = b.SearchHeuristic = c.SearchHeuristic = d.SearchHeuristic = 3;
            var queue = new H.HexCellPriorityQueue();
            queue.Enqueue(c);
            queue.Enqueue(b);
            queue.Enqueue(a);
            queue.Enqueue(d);
            b.Distance = 2;
            queue.Change(b, 8);
            Assert.That(queue.Count, Is.EqualTo(4));
            Assert.That(new[] { queue.Dequeue(), queue.Dequeue(), queue.Dequeue(), queue.Dequeue() },
                Is.EqualTo(new[] { b, d, a, c }));
            Assert.That(queue.Count, Is.Zero);
        }

        [Test]
        public void HM16_優先度の箱を空にして再利用すると古い鎖が戻らない()
        {
            H.HexGrid grid = Grid();
            H.HexCell first = grid.Cells[0], second = grid.Cells[1];
            first.Distance = second.Distance = 5;
            var queue = new H.HexCellPriorityQueue();
            queue.Enqueue(first);
            queue.Enqueue(second);
            queue.Clear();
            Assert.That(queue.Count, Is.Zero);
            second.Distance = 2;
            queue.Enqueue(second);
            Assert.That(queue.Count, Is.EqualTo(1));
            Assert.That(queue.Dequeue(), Is.SameAs(second));
            Assert.That(queue.Count, Is.Zero);
            Assert.That(queue.Dequeue(), Is.Null);
        }

        [Test]
        public void HM16_Clearを押すと道筋と画面の出発点の表示がどちらも消える()
        {
            H.HexGrid grid = Grid();
            var editor = owner.AddComponent<H.HexMapEditor>();
            editor.Grid = grid;
            editor.BuildControls();
            editor.SetEditMode(false);
            editor.SelectStart();
            Button clear = Object.FindObjectsByType<Button>().Single(button => button.name == "Clear");
            string Status() => Object.FindObjectsByType<TextMeshProUGUI>()
                .Single(text => text.text.StartsWith("Navigation")).text;
            Assert.That(Status(), Does.Contain("Start " + grid.Cells[0].Coordinates));
            clear.onClick.Invoke();
            Assert.That(grid.Search.StartCell, Is.Null);
            Assert.That(Status(), Does.Contain("Start choose start"));
        }

        [UnityTest]
        public IEnumerator HM16_探索中に目的地を変えても古い探索が新しい費用を書き換えない()
        {
            H.HexGrid grid = Grid(2);
            H.HexCell source = Cell(grid, 3, 4);
            grid.Search.FindPath(source, Cell(grid, 9, 9));
            yield return null;
            H.HexCell goal = Cell(grid, 4, 4);
            grid.Search.FindPath(source, goal, false);
            int[] distances = grid.Cells.Select(cell => cell.Distance).ToArray();
            yield return null;
            yield return null;
            Assert.That(grid.Search.IsSearching, Is.False);
            Assert.That(grid.Search.GoalReached, Is.True);
            Assert.That(grid.Search.GoalCell, Is.SameAs(goal));
            Assert.That(goal.Distance, Is.EqualTo(5));
            Assert.That(grid.Cells.Select(cell => cell.Distance), Is.EqualTo(distances));
        }
    }
}
