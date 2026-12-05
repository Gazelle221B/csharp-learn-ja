using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using S = CSharpLearn.Prototypes.Serpensquares;

namespace UnityVerify
{
    public sealed class SerpensquaresTests
    {
        [Test]
        public void P05_八つの出口は隣の正しい入口へ移り盤外で止まる()
        {
            var grid = new S.Grid(3, 3);
            int[] expectedAnchors = { 5, 4, 7, 6, 1, 0, 3, 2 };
            for (int anchor = 0; anchor < 8; anchor++)
            {
                var p = new S.Grid.Position(1, 1, anchor);
                Assert.That(grid.StepToAdjacentTile(ref p), Is.True);
                Assert.That(p.anchor, Is.EqualTo(expectedAnchors[anchor]));
                Assert.That(p.row, Is.EqualTo(anchor < 2 ? 2 : anchor < 4 ? 1 : anchor < 6 ? 0 : 1));
                Assert.That(p.column, Is.EqualTo(anchor < 2 ? 1 : anchor < 4 ? 2 : anchor < 6 ? 1 : 0));
            }
            var edge = new S.Grid.Position(2, 1, 0);
            Assert.That(grid.StepToAdjacentTile(ref edge), Is.False);
            Assert.That(edge.row, Is.EqualTo(3));
            Assert.That(grid.GetTileCenter(new S.Grid.Position(1, 1, 0)), Is.EqualTo(float2.zero));
        }

        [Test]
        public void P05_同じ種で四組の接続が再現し八つの入口を一度ずつ使う()
        {
            var a = new S.Grid();
            var b = new S.Grid();
            var p = new S.Grid.Position(2, 4, 0);
            a.StartNewGame(123); b.StartNewGame(123);
            a.CreateTile(p); b.CreateTile(p);
            int mask = 0;
            for (int i = 0; i < 4; i++)
            {
                var c = a.GetConnection(p, i);
                Assert.That(c.a, Is.EqualTo(b.GetConnection(p, i).a));
                Assert.That(c.b, Is.EqualTo(b.GetConnection(p, i).b));
                Assert.That(mask & (1 << c.a), Is.Zero);
                mask |= 1 << c.a;
                Assert.That(mask & (1 << c.b), Is.Zero);
                mask |= 1 << c.b;
            }
            Assert.That(mask, Is.EqualTo(255));
            Assert.That(a.TileCount, Is.EqualTo(1));
        }

        [Test]
        public void P05_右回転は入口一個ぶんで八回後と逆回転で元に戻る()
        {
            var grid = new S.Grid();
            var p = new S.Grid.Position(2, 4, 0);
            grid.SetTile(p, 0, 3, 1, 5, 2, 7, 4, 6);
            grid.RotateTile(p, true);
            Assert.That(grid.GetConnection(p, 0).a, Is.EqualTo(1));
            Assert.That(grid.GetConnection(p, 0).b, Is.EqualTo(4));
            grid.RotateTile(p, false);
            Assert.That(grid.GetConnection(p, 0).a, Is.Zero);
            for (int i = 0; i < 8; i++) grid.RotateTile(p, true);
            Assert.That(grid.GetConnection(p, 0).b, Is.EqualTo(3));
            Assert.That(S.Grid.BridgeHeight(0), Is.EqualTo(0.3f).Within(0.00001f));
            Assert.That(S.Grid.BridgeHeight(3), Is.EqualTo(-0.3f).Within(0.00001f));
        }

        [Test]
        public void P05_盤外へ抜けた橋は一点になり使用済み橋への衝突は零点()
        {
            var grid = new S.Grid(1, 1);
            var tile = new S.Grid.Position(0, 0, 0);
            grid.SetTile(tile, 0, 3, 1, 5, 2, 7, 4, 6);
            using var first = new S.Path();
            using var second = new S.Path();
            var p = tile;
            Assert.That(grid.TryMoveThroughTile(ref p, first, 0), Is.False);
            Assert.That(first.Length, Is.EqualTo(1));
            Assert.That(p.column, Is.EqualTo(1));
            p = new S.Grid.Position(0, 0, 3);
            Assert.That(grid.TryMoveThroughTile(ref p, second, 1), Is.False);
            Assert.That(second.Length, Is.Zero);
            Assert.That(grid.GetConnection(tile, 0).owner, Is.Zero);
        }

        [Test]
        public void P05_四人が止まるまで順を送り二人戦の再開は南北と零点に戻る()
        {
            var owner = new GameObject("Serpensquares test");
            try
            {
                var game = owner.AddComponent<S.Game>();
                game.ReadInput = false;
                game.Configure(3, 3, 123);
                game.StartNewGame(4);
                for (int player = 0; player < 4; player++)
                {
                    Assert.That(game.CurrentPlayerIndex, Is.EqualTo(player));
                    var p = game.GetPlayer(player).Position;
                    // Pair adjacent anchors on the entry side, so this bridge exits the board.
                    game.Board.SetTile(p, 0, 1, 2, 3, 4, 5, 6, 7);
                    game.PlaceTile();
                    Assert.That(game.GetPlayer(player).Score, Is.EqualTo(1));
                    Assert.That(game.GetPlayer(player).CanKeepWalking, Is.False);
                }
                Assert.That(game.IsPlaying, Is.False);
                Assert.That(game.Board.TileCount, Is.EqualTo(4));
                game.StartNewGame(2);
                Assert.That(game.IsPlaying, Is.True);
                Assert.That(game.ActivePlayerCount, Is.EqualTo(2));
                Assert.That(game.GetPlayer(0).Position.row, Is.EqualTo(2));
                Assert.That(game.GetPlayer(1).Position.row, Is.Zero);
                Assert.That(game.GetPlayer(0).Score, Is.Zero);
                Assert.That(game.GetPlayer(3).Score, Is.Zero);
                Assert.That(game.Board.TileCount, Is.EqualTo(1));
            }
            finally { Object.DestroyImmediate(owner); }
        }

        [Test]
        public void P05_歩行役は原文の待ち時間で生まれ高さ零点零七五を保ち消去できる()
        {
            using var path = new S.Path();
            path.Add(new float2(0, 0), new float2(3, 0), 0.3f);
            path.Schedule(0.1f);
            var walkers = path.Walkers;
            Assert.That(walkers.Length, Is.EqualTo(1));
            // Original spawn progress: 0.1 + speed 3 × dt 0.1 = 0.4.
            Assert.That(walkers[0].position.x, Is.EqualTo(0.4f).Within(0.00001f));
            Assert.That(walkers[0].position.y, Is.EqualTo(0.375f).Within(0.00001f));
            Assert.That(walkers[0].direction, Is.EqualTo(new float2(1, 0)));
            path.Schedule(0.1f);
            Assert.That(path.Walkers[0].position.x, Is.EqualTo(0.7f).Within(0.00001f));
            path.Clear();
            Assert.That(path.Length, Is.Zero);
            Assert.That(path.Walkers.Length, Is.Zero);
        }
    }
}
