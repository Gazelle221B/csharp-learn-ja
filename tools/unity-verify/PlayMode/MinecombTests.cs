using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using M = CSharpLearn.Prototypes.Minecomb;

namespace UnityVerify
{
    public sealed class MinecombTests
    {
        [Test]
        public void P02_偶数列と奇数列は異なる六近傍を持ち行端を越えない()
        {
            using var grid = new M.Grid(3, 5);
            Assert.That(grid.Neighbor(7, 4), Is.EqualTo(new int2(2, 1)));
            Assert.That(grid.Neighbor(6, 4), Is.EqualTo(new int2(0, 0)));
            Assert.That(grid.TryGetIndex(0, -1, out _), Is.False);
            grid.SetMines(7);
            foreach (int index in new[] { 2, 12, 6, 8, 11, 13 })
                Assert.That((int)grid[index] & 7, Is.EqualTo(1), "neighbor " + index);
            Assert.That((int)grid[1] & 7, Is.Zero);
        }

        [Test]
        public void P02_固定シードで重複のない三十個の地雷と同じ盤面になる()
        {
            using var a = new M.Grid(8, 21);
            using var b = new M.Grid(8, 21);
            a.PlaceMines(30, 123);
            b.PlaceMines(30, 123);
            int mines = 0;
            for (int i = 0; i < a.CellCount; i++)
            {
                Assert.That(a[i], Is.EqualTo(b[i]));
                if ((a[i] & M.CellState.Mine) != 0) mines++;
            }
            Assert.That(mines, Is.EqualTo(30));
        }

        [Test]
        public void P02_印は確定と不明となしを巡りどちらの印も公開を止める()
        {
            var owner = new GameObject("Minecomb test");
            try
            {
                var game = owner.AddComponent<M.Game>();
                game.Configure(3, 5, 1, 123);
                game.PerformAction(0, false);
                Assert.That(game.Board[0] & M.CellState.Marked, Is.EqualTo(M.CellState.MarkedSure));
                Assert.That(game.UnknownMines, Is.Zero);
                game.PerformAction(0, true);
                Assert.That(game.Board[0] & M.CellState.Revealed, Is.EqualTo(M.CellState.Zero));
                game.PerformAction(0, false);
                Assert.That(game.Board[0] & M.CellState.Marked, Is.EqualTo(M.CellState.MarkedUnsure));
                Assert.That(game.UnknownMines, Is.EqualTo(1));
                game.PerformAction(0, true);
                Assert.That(game.Board[0] & M.CellState.Revealed, Is.EqualTo(M.CellState.Zero));
                game.PerformAction(0, false);
                Assert.That(game.Board[0] & M.CellState.Marked, Is.EqualTo(M.CellState.Zero));
            }
            finally { Object.DestroyImmediate(owner); }
        }

        [Test]
        public void P02_空領域と数字境界を開くと安全セル十四個で成功する()
        {
            var owner = new GameObject("Minecomb test");
            try
            {
                var game = owner.AddComponent<M.Game>();
                game.Configure(3, 5, 1, 123);
                game.Board.SetMines(14);
                game.PerformAction(0, true);
                Assert.That(game.Board.RevealedCount[0], Is.EqualTo(14));
                Assert.That(game.Board[14] & M.CellState.Revealed, Is.EqualTo(M.CellState.Zero));
                Assert.That(game.State, Is.EqualTo(M.GameState.Success));
            }
            finally { Object.DestroyImmediate(owner); }
        }

        [Test]
        public void P02_地雷を開くと地雷と誤印を見せ次の操作は新盤面に適用する()
        {
            var owner = new GameObject("Minecomb test");
            try
            {
                var game = owner.AddComponent<M.Game>();
                game.Configure(3, 5, 2, 123);
                game.Board.SetMines(7, 14);
                game.PerformAction(0, false);
                game.PerformAction(7, true);
                Assert.That(game.State, Is.EqualTo(M.GameState.Failure));
                Assert.That(game.Board[14] & M.CellState.Revealed, Is.Not.EqualTo(M.CellState.Zero));
                Assert.That(game.Board[0] & M.CellState.Revealed, Is.Not.EqualTo(M.CellState.Zero));
                game.PerformAction(4, false);
                Assert.That(game.State, Is.EqualTo(M.GameState.Playing));
                Assert.That(game.Board.RevealedCount[0], Is.Zero);
                Assert.That(game.Board[4] & M.CellState.MarkedSure, Is.Not.EqualTo(M.CellState.Zero));
                Assert.That(game.UnknownMines, Is.EqualTo(1));
            }
            finally { Object.DestroyImmediate(owner); }
        }

        [Test]
        public void P02_セル中央と隙間の境界および波紋の高さが図と一致する()
        {
            using var grid = new M.Grid(3, 5);
            Vector3 center = M.GridVisualization.CellPosition(grid, 7);
            Assert.That(center, Is.EqualTo(new Vector3(0f, 0f, 2f)));
            Assert.That(M.GridVisualization.TryGetHitCell(grid, new Ray(center + Vector3.up * 10f, Vector3.down), out int index), Is.True);
            Assert.That(index, Is.EqualTo(7));
            Assert.That(M.GridVisualization.TryGetHitCell(grid, new Ray(center + new Vector3(2.5f, 10f, 0f), Vector3.down), out _), Is.False);
            Assert.That(M.GridVisualization.TryGetHitCell(grid, new Ray(center + Vector3.up, Vector3.right), out _), Is.False);
            Assert.That(M.GridVisualization.RippleHeight(5f, 0.2f), Is.EqualTo(1.92f).Within(0.00001f));
            Assert.That(M.GridVisualization.RippleHeight(0f, 0.2f), Is.Zero);
        }
    }
}
