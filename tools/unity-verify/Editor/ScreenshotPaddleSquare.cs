using System.Collections.Generic;
using UnityEngine;
using P = CSharpLearn.Prototypes.PaddleSquare;

namespace UnityVerify
{
    internal static class ScreenshotPaddleSquare
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("contact", 1);
            yield return Shot("scored", 2);
            yield return Shot("game-over", 3);
        }

        static Screenshot Shot(string name, int phase) => new Screenshot(
            "prototypes/01-paddle-square/" + name, "GameView", 850, 650,
            () => Prepare(), play: true, playFrames: 12,
            beforePlayFrame: frame => { if (frame == 1) Pose(phase); });

        static void Prepare()
        {
            new GameObject("Paddle Square").AddComponent<P.Game>();
        }

        static void Pose(int phase)
        {
            var game = Object.FindAnyObjectByType<P.Game>();
            game.enabled = false;
            game.StartNewGame();
            game.transform.Find("Start").GetComponent<ParticleSystem>().Clear(true);
            ScreenshotScene.Set(game.Ball, "position", new Vector2(2f, -5f));
            ScreenshotScene.Set(game.Ball, "velocity", new Vector2(8f, -10f));
            if (phase == 1)
            {
                ScreenshotScene.Set(game.Ball, "position", new Vector2(2f, -9.4f));
                game.Tick(0.02f, 0f);
            }
            else if (phase >= 2)
            {
                int points = phase == 2 ? 1 : 3;
                for (int i = 0; i < points; i++)
                {
                    ScreenshotScene.Set(game.Ball, "position", new Vector2(8f, -9.4f));
                    ScreenshotScene.Set(game.Ball, "velocity", new Vector2(0f, -10f));
                    game.Tick(0.02f, 0f);
                }
            }
            game.Ball.UpdateVisualization();
        }
    }
}
