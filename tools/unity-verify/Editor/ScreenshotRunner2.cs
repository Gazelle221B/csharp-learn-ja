using System.Collections.Generic;
using UnityEngine;
using R = CSharpLearn.Prototypes.Runner2;

namespace UnityVerify
{
    internal static class ScreenshotRunner2
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("jump", 1);
            yield return Shot("skyline", 2);
            yield return Shot("collision", 3);
        }

        static Screenshot Shot(string name, int mode) => new Screenshot(
            "prototypes/03-runner-2/" + name, "GameView", 1000, 700,
            () => {
                var game = new GameObject("Runner 2").AddComponent<R.Game>();
                game.ReadInput = false;
                // 低い天井が手前に重ならず、通常の設定で街を見渡せます。
                game.Seed = 14;
                game.BuildScene();
            }, play: true, playFrames: mode == 3 ? 30 : 8,
            beforePlayFrame: frame => {
                if (frame != 0) return;
                var game = Object.FindAnyObjectByType<R.Game>();
                game.StartNewGame();
                if (mode == 3)
                {
                    var current = game.Obstacles.Leftmost;
                    while (current.MaxX < 0.5f) current = current.Next;
                    current.Next.transform.localPosition += Vector3.up * 20f;
                    for (int i = 0; i < 1000 && game.IsPlaying; i++) game.Advance(1f / 120f);
                    if (game.IsPlaying) throw new System.InvalidOperationException("Runner 2 did not collide with the raised obstacle.");
                }
                else
                {
                    for (int i = 0; i < (mode == 2 ? 10 : 180); i++) game.Advance(1f / 120f);
                    if (mode == 1)
                    {
                        game.Runner.StartJumping();
                        for (int i = 0; i < 24; i++) game.Advance(1f / 120f);
                        if (!game.IsPlaying || game.Runner.Grounded)
                            throw new System.InvalidOperationException("Runner 2 did not reach the jump frame.");
                    }
                }
            });

    }
}
