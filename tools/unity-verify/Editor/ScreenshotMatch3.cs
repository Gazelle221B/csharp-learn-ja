using System.Collections.Generic;
using UnityEngine;
using M = CSharpLearn.Prototypes.Match3;

namespace UnityVerify
{
    internal static class ScreenshotMatch3
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("swap", 1);
            yield return Shot("cleared", 2);
            yield return Shot("falling", 3);
        }

        static Screenshot Shot(string name, int stage) => new Screenshot(
            "prototypes/06-match-3/" + name, "GameView", 1000, 760,
            () => new GameObject("Match 3").AddComponent<M.Game>(),
            play: true, playFrames: 2, beforePlayFrame: frame =>
            {
                var game = Object.FindFirstObjectByType<M.Game>();
                if (frame != 0)
                {
                    int expected = stage >= 2 ? 3 : 0;
                    if (game.Board.TotalScore != expected)
                        throw new System.InvalidOperationException($"Match 3 {name}: expected score {expected}, got {game.Board.TotalScore}");
                    return;
                }
                game.ReadInput = false;
                var values = new M.TileState[64];
                for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++)
                    values[y * 8 + x] = (M.TileState)(1 + (x + 2 * y) % 7);
                values[2 * 8 + 2] = M.TileState.A;
                values[2 * 8 + 3] = M.TileState.B;
                values[2 * 8 + 4] = M.TileState.A;
                values[3 * 8 + 3] = M.TileState.A;
                game.Configure(8, 8, values, 123);
                ScreenshotScene.Set(game, "selected", new Unity.Mathematics.int2(3, 3));
                game.transform.Find("Selected cell").localPosition = new Vector3(-0.5f, -0.5f, 0.45f);
                if (stage == 0) return;
                if (!game.DoMove(new M.Move(new Unity.Mathematics.int2(3, 3), M.MoveDirection.Down)))
                    throw new System.InvalidOperationException("Match 3 capture move must form a match.");
                // 両方の文字が見えるよう、二枚が重なる前に撮ります。
                game.Advance(stage == 1 ? 0.06f : 0.25f);
                if (stage == 2) game.Advance(0.12f);
                if (stage == 3) { game.Advance(0.25f); game.Advance(0.13f); }
            });
    }
}
