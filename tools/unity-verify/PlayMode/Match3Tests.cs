using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using M = CSharpLearn.Prototypes.Match3;

namespace UnityVerify
{
    public sealed class Match3Tests
    {
        GameObject owner;
        M.Match3Game game;

        [SetUp]
        public void SetUp()
        {
            owner = new GameObject("Match 3 test");
            game = owner.AddComponent<M.Match3Game>();
        }

        [TearDown]
        public void TearDown() => Object.DestroyImmediate(owner);

        static M.TileState[] States(params int[] values) => System.Array.ConvertAll(values, value => (M.TileState)value);

        [Test]
        public void P06_開始盤面は同じ種で再現し三連がなく合法手を持つ()
        {
            game.StartNewGame(8, 8, 123);
            var snapshot = new M.TileState[64];
            for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++)
            {
                snapshot[y * 8 + x] = game[x, y];
                if (x > 1) Assert.That(game[x, y] == game[x - 1, y] && game[x, y] == game[x - 2, y], Is.False);
                if (y > 1) Assert.That(game[x, y] == game[x, y - 1] && game[x, y] == game[x, y - 2], Is.False);
            }
            Assert.That(game.PossibleMove.IsValid, Is.True);
            Assert.That(game.HasMatches, Is.False);
            game.StartNewGame(8, 8, 123);
            for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++)
                Assert.That(game[x, y], Is.EqualTo(snapshot[y * 8 + x]));
            Assert.That(game.TryMove(game.PossibleMove), Is.True);
        }

        [Test]
        public void P06_失敗と盤外交換は元のままで成功後は三点と三つの穴になる()
        {
            game.LoadBoard(3, 3, States(1, 2, 1, 3, 1, 4, 5, 6, 7));
            Assert.That(game.TryMove(new M.Move(new int2(0, 0), M.MoveDirection.Up)), Is.False);
            Assert.That(game[0, 0], Is.EqualTo(M.TileState.A));
            Assert.That(game[0, 1], Is.EqualTo(M.TileState.C));
            Assert.That(game.TryMove(new M.Move(new int2(0, 0), M.MoveDirection.Left)), Is.False);
            Assert.That(game.TryMove(new M.Move(new int2(1, 1), M.MoveDirection.Down)), Is.True);
            Assert.That(game.TotalScore, Is.Zero);
            Assert.That(game.TryMove(game.PossibleMove), Is.False);
            game.ProcessMatches();
            Assert.That(game.TotalScore, Is.EqualTo(3));
            Assert.That(game.ClearedTileCoordinates.Count, Is.EqualTo(3));
            Assert.That(game.Scores[0].Position, Is.EqualTo(new float2(1, 0)));
            Assert.That(game.NeedsFilling, Is.True);
        }

        [Test]
        public void P06_交差は五マスを一度ずつ消し横三点と縦六点を加える()
        {
            var values = new M.TileState[25];
            for (int y = 0; y < 5; y++) for (int x = 0; x < 5; x++)
                values[y * 5 + x] = (M.TileState)(1 + (x + 2 * y) % 7);
            for (int i = 1; i <= 3; i++) { values[2 * 5 + i] = M.TileState.A; values[i * 5 + 2] = M.TileState.A; }
            game.LoadBoard(5, 5, values);
            game.ProcessMatches();
            Assert.That(game.ClearedTileCoordinates.Count, Is.EqualTo(5));
            Assert.That(game.Scores.Count, Is.EqualTo(2));
            Assert.That(game.Scores[0].Value, Is.EqualTo(3));
            Assert.That(game.Scores[1].Value, Is.EqualTo(6));
            Assert.That(game.TotalScore, Is.EqualTo(9));
            Assert.That(game.Scores[0].Position, Is.EqualTo(new float2(2, 2)));
        }

        [Test]
        public void P06_下から穴を詰め上から補充し落下元と落下先を記録する()
        {
            game.LoadBoard(3, 4, States(1, 1, 1, 2, 3, 4, 5, 6, 7, 3, 4, 5), 123);
            game.ProcessMatches();
            game.DropTiles();
            Assert.That(game[0, 0], Is.EqualTo(M.TileState.B));
            Assert.That(game[0, 1], Is.EqualTo(M.TileState.E));
            Assert.That(game[0, 2], Is.EqualTo(M.TileState.C));
            Assert.That(game.DroppedTiles.Count, Is.EqualTo(12));
            Assert.That(game.DroppedTiles[0].Coordinates, Is.EqualTo(new int2(0, 0)));
            Assert.That(game.DroppedTiles[0].FromY, Is.EqualTo(1));
            Assert.That(game.DroppedTiles[3].Coordinates, Is.EqualTo(new int2(0, 3)));
            Assert.That(game.DroppedTiles[3].FromY, Is.EqualTo(4));
            Assert.That((4f + M.Game.NewDropOffset - 3f) / M.Game.DropSpeed, Is.EqualTo(0.375f));
            Assert.That(game.NeedsFilling, Is.False);
            for (int y = 0; y < 4; y++) for (int x = 0; x < 3; x++)
                Assert.That(game[x, y], Is.Not.EqualTo(M.TileState.None));

            // 中段を消すと、下に一枚・上に二枚あったBがつながります。
            game.LoadBoard(3, 4, States(2, 3, 4, 1, 1, 1, 2, 5, 6, 2, 7, 3), 123);
            game.ProcessMatches();
            Assert.That(game.TotalScore, Is.EqualTo(3));
            game.DropTiles();
            Assert.That(game.HasMatches, Is.True);
            game.ProcessMatches();
            Assert.That(game.Scores[0].Value, Is.EqualTo(6));
            Assert.That(game.TotalScore, Is.EqualTo(9));
        }

        [Test]
        public void P06_手のない盤面で終了し開始し直すと得点と通知を戻す()
        {
            game.LoadBoard(3, 3, States(1, 2, 3, 4, 5, 6, 7, 1, 2));
            Assert.That(game.IsGameOver, Is.True);
            Assert.That(game.FindMove().IsValid, Is.False);
            game.LoadBoard(3, 3, States(1, 1, 1, 3, 4, 5, 6, 7, 2));
            game.ProcessMatches();
            Assert.That(game.TotalScore, Is.EqualTo(3));
            game.StartNewGame(8, 8, 321);
            Assert.That(game.IsGameOver, Is.False);
            Assert.That(game.TotalScore, Is.Zero);
            Assert.That(game.NeedsFilling, Is.False);
            Assert.That(game.ClearedTileCoordinates.Count, Is.Zero);
            Assert.That(game.Scores.Count, Is.Zero);
        }

        [Test]
        public void P06_交換の中間は奥行き半分ずれ失敗時は戻るまで次を受けない()
        {
            Assert.That(M.Game.SwapPosition(Vector3.zero, Vector3.right, 0.5f, true),
                Is.EqualTo(new Vector3(0.5f, 0f, -0.5f)));
            var skin = owner.AddComponent<M.Game>();
            skin.ReadInput = false;
            skin.Configure(3, 3, States(1, 2, 1, 3, 1, 4, 5, 6, 7));
            Assert.That(skin.DoMove(new M.Move(new int2(0, 0), M.MoveDirection.Up)), Is.False);
            Assert.That(skin.BusyDuration, Is.EqualTo(0.5f));
            Assert.That(skin.DoMove(new M.Move(new int2(1, 1), M.MoveDirection.Down)), Is.False);
            skin.Advance(0.5f);
            Assert.That(skin.IsBusy, Is.False);
            Assert.That(game[0, 0], Is.EqualTo(M.TileState.A));
            Assert.That(skin.DoMove(new M.Move(new int2(1, 1), M.MoveDirection.Down)), Is.True);
            skin.Advance(0.125f);
            Assert.That(game.TotalScore, Is.Zero);
            skin.Advance(0.125f);
            Assert.That(game.TotalScore, Is.EqualTo(3));
            Assert.That(game.NeedsFilling, Is.True);
        }
    }
}
