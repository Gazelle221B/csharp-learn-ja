using NUnit.Framework;
using UnityEngine;
using B = CSharpLearn.TowerDefense.TheBoard;

namespace UnityVerify
{
    public sealed class TowerDefenseBoardTests
    {
        [Test]
        public void TD01_座標と配列と盤面外の選択が一致する()
        {
            var board = new B.GameBoard(5, 5);
            B.GameTile tile = board.GetTile(2, 1);
            Assert.That(tile.Index, Is.EqualTo(7));
            Assert.That(tile.Position, Is.EqualTo(new Vector3(0f, 0f, -1f)));
            Assert.That(tile.North.Index, Is.EqualTo(12));
            Assert.That(tile.West.Index, Is.EqualTo(6));
            Assert.That(board.GetTile(new Ray(new Vector3(0f, 5f, -1f), Vector3.down)), Is.SameAs(tile));
            Assert.That(board.GetTile(new Ray(new Vector3(2.6f, 5f, 0f), Vector3.down)), Is.Null);
            Assert.That(board.GetTile(-1, 1), Is.Null);
            Assert.That(board[0].West, Is.Null);
            Assert.That(board[0].South, Is.Null);
        }

        [Test]
        public void TD01_中心へ広げる探索は距離と交互の曲がり方を決める()
        {
            var board = new B.GameBoard(5, 5);
            int[] expected = { 4, 3, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 3, 4 };
            for (int i = 0; i < board.Count; i++) Assert.That(board[i].Distance, Is.EqualTo(expected[i]), "tile " + i);
            Assert.That(board[0].NextOnPath.Index, Is.EqualTo(5));
            Assert.That(board[5].NextOnPath.Index, Is.EqualTo(6));
            Assert.That(board[6].NextOnPath.Index, Is.EqualTo(11));
            Assert.That(board[11].NextOnPath.Index, Is.EqualTo(12));
            Assert.That(board[7].PathDirection, Is.EqualTo(Vector3.forward));
            Assert.That(board[12].NextOnPath, Is.Null);
        }

        [Test]
        public void TD01_隅を閉じ込める壁を戻し壁自身の脱出口も残す()
        {
            var board = new B.GameBoard(5, 5);
            Assert.That(board.ToggleWall(1), Is.True);
            Assert.That(board[1].Distance, Is.EqualTo(3));
            Assert.That(board[1].NextOnPath.Index, Is.EqualTo(6));
            Assert.That(board.ToggleWall(5), Is.False);
            Assert.That(board[5].ContentType, Is.EqualTo(B.GameTileContentType.Empty));
            Assert.That(board[0].NextOnPath.Index, Is.EqualTo(5));
            Assert.That(board[0].Distance, Is.EqualTo(4));
            Assert.That(board.ToggleWall(1), Is.True);
            Assert.That(board[1].ContentType, Is.EqualTo(B.GameTileContentType.Empty));
        }

        [Test]
        public void TD01_最後の目的地と異種の内容を置き換えない()
        {
            var board = new B.GameBoard(5, 5);
            Assert.That(board.ToggleDestination(12), Is.False);
            Assert.That(board[12].ContentType, Is.EqualTo(B.GameTileContentType.Destination));
            Assert.That(board.ToggleWall(12), Is.False);
            Assert.That(board.ToggleWall(1), Is.True);
            Assert.That(board.ToggleDestination(1), Is.False);
            Assert.That(board[1].ContentType, Is.EqualTo(B.GameTileContentType.Wall));
            Assert.That(board[0].Distance, Is.EqualTo(4));
        }

        [Test]
        public void TD01_二つの目的地から近い方へ向かい片方を除去できる()
        {
            var board = new B.GameBoard(5, 5);
            Assert.That(board.ToggleDestination(0), Is.True);
            Assert.That(board[1].Distance, Is.EqualTo(1));
            Assert.That(board[1].NextOnPath.Index, Is.Zero);
            Assert.That(board[7].Distance, Is.EqualTo(1));
            Assert.That(board[7].NextOnPath.Index, Is.EqualTo(12));
            Assert.That(board.ToggleDestination(12), Is.True);
            Assert.That(board[24].Distance, Is.EqualTo(8));
            Assert.That(board[12].ContentType, Is.EqualTo(B.GameTileContentType.Empty));
        }

        [Test]
        public void TD01_リセットで壁と追加目的地と距離を初期状態へ戻す()
        {
            var board = new B.GameBoard(5, 5);
            board.ToggleWall(1);
            board.ToggleDestination(24);
            board.ToggleDestination(12);
            board.ShowPaths = true;
            board.ShowGrid = false;
            board.Reset();
            for (int i = 0; i < board.Count; i++)
                Assert.That(board[i].ContentType, Is.EqualTo(i == 12 ? B.GameTileContentType.Destination : B.GameTileContentType.Empty));
            Assert.That(board[0].Distance, Is.EqualTo(4));
            Assert.That(board[24].Distance, Is.EqualTo(4));
            Assert.That(board[12].Distance, Is.Zero);
            // 表示の選択は盤面の配置を戻しても保持します。
            Assert.That(board.ShowPaths, Is.True);
            Assert.That(board.ShowGrid, Is.False);
        }

        [Test]
        public void TD01_組み立て直後から中央のタイルに選択枠が出る()
        {
            var owner = new GameObject("TD01 Game");
            try
            {
                var game = owner.AddComponent<B.Game>();
                game.Configure(5, 5);
                Assert.That(game.View.SelectedIndex, Is.EqualTo(12));
            }
            finally
            {
                Object.DestroyImmediate(owner);
            }
        }
    }
}
