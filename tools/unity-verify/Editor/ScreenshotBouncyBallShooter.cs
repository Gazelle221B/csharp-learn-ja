using System.Collections.Generic;
using Unity.Mathematics;
using UnityEngine;
using B = CSharpLearn.Prototypes.BouncyBallShooter;

namespace UnityVerify
{
    internal static class ScreenshotBouncyBallShooter
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("fragments", 1);
            yield return Shot("wrap", 2);
            yield return Shot("game-over", 3);
        }

        static Screenshot Shot(string name, int mode) => new Screenshot(
            "prototypes/07-bouncy-ball-shooter/" + name, "GameView", 1000, 760,
            () => {
                var game = new GameObject("Bouncy Ball Shooter").AddComponent<B.Game>();
                game.ReadInput = false;
                // GameViewの幅が決まってから、手動で初期化します。
                game.enabled = false;
            }, play: true, playFrames: 8,
            beforePlayFrame: frame => {
                if (frame != 0) return;
                var game = Object.FindAnyObjectByType<B.Game>();
                game.StartNewGame();
                game.enabled = false;
                if (mode == 3)
                {
                    for (int i = 0; i < 6; i++)
                    {
                        float radians = i * math.PI / 3f;
                        game.AddBall(new float2(math.cos(radians), math.sin(radians)) * 6.5f,
                            new float2(-math.sin(radians), math.cos(radians)) * 0.7f, 1 + i % 2, i % 3);
                    }
                    for (int i = 0; i < 10; i++) game.AddBall(new float2(0.9f, 0f), float2.zero, 0);
                    game.SimulateStep(0.01f);
                    game.Advance(0f);
                    if (game.IsPlaying) throw new System.InvalidOperationException("Bouncy game did not finish after ten contacts.");
                    game.Advance(0.35f);
                    // 終了直後の粒子が散ったあとの、読める終了表示を撮ります。
                    game.GetComponentInChildren<ParticleSystem>().Simulate(0.6f, true, false, true);
                    return;
                }
                for (int i = 0; i < (mode == 1 ? 6 : mode == 2 ? 8 : 17); i++)
                {
                    float radians = i * 2.3999632f;
                    float distance = 4f + i % 4 * 1.35f;
                    float2 position = new float2(math.cos(radians), math.sin(radians)) * distance;
                    if (mode == 1) position.x -= 4f;
                    game.AddBall(position,
                        new float2(math.sin(radians), math.cos(radians)) * 0.25f, i % 3, i % 3);
                }
                if (mode == 1)
                {
                    game.AddBall(new float2(2.5f, 1f), float2.zero, 2, 1);
                    game.AddBullet(new float2(3.5f, 1f), float2.zero);
                    game.SimulateStep(0.01f);
                    game.Advance(0f);
                    if (game.DisplayScore < 1) throw new System.InvalidOperationException("The screenshot bullet did not split a ball.");
                    game.Eye.fieldOfView = 43f;
                }
                else if (mode == 2)
                {
                    float extent = B.Area2D.FromView(game.Eye).Extents.x;
                    game.AddBall(new float2(extent - 2.4f, 1.2f), new float2(4f, 0f), 2, 1);
                    game.AddBall(new float2(-extent + 2.1f, -1.4f), new float2(-3f, 0f), 1, 2);
                    game.AddBullet(new float2(-extent + 2f, 1.2f), new float2(12f, 0f));
                }
                for (int i = 0; i < 18; i++)
                {
                    game.TargetPosition = new Vector2(-1.7f, 1.5f);
                    game.Advance(0.01f);
                }
                game.Advance(0f);
            });
    }
}
