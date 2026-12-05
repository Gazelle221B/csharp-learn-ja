using System.Collections.Generic;
using UnityEngine;
using S = CSharpLearn.Prototypes.Serpensquares;

namespace UnityVerify
{
    internal static class ScreenshotSerpensquares
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("rotation", 1);
            yield return Shot("paths", 2);
            yield return Shot("finished", 3);
        }

        static Screenshot Shot(string name, int stage) => new Screenshot(
            "prototypes/05-serpensquares/" + name, "GameView", 1000, 760,
            () =>
            {
                var camera = ScreenshotScene.Camera(new Vector3(0, 80, -12), Vector3.zero, 29);
                camera.farClipPlane = 200f;
                var game = new GameObject("Serpensquares").AddComponent<S.Game>();
                game.ReadInput = false;
            }, play: true, playFrames: 3, beforePlayFrame: frame =>
            {
                if (frame != 0) return;
                var game = Object.FindFirstObjectByType<S.Game>();
                game.Configure(9, 5, 123);
                game.BuildScene();
                game.StartNewGame(4);
                int turns = stage == 0 ? 4 : stage == 1 ? 12 : stage == 2 ? 24 : 500;
                for (int turn = 0; turn < turns && game.IsPlaying; turn++)
                {
                    ChooseInwardRotation(game);
                    game.PlaceTile();
                }
                if (stage == 1 && game.IsPlaying) game.RotateTile(true);
                for (int i = 0; i < 240; i++) game.Advance(1f / 60f);
                if (stage == 2)
                {
                    // A closer oblique view makes the separate bridge heights visible.
                    var camera = Camera.main;
                    Vector3 target = new Vector3(-3, 0, 0);
                    Vector3 eye = new Vector3(-3, 45, -30);
                    camera.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(target - eye));
                    camera.orthographicSize = 15f;
                }
                if (stage == 3 && game.IsPlaying)
                    throw new System.InvalidOperationException("Serpensquares did not finish after 500 turns.");
            });

        static void ChooseInwardRotation(S.Game game)
        {
            var p = game.GetPlayer(game.CurrentPlayerIndex).Position;
            int best = 0;
            float bestDistance = float.MaxValue;
            for (int rotation = 0; rotation < 8; rotation++)
            {
                for (int connection = 0; connection < 4; connection++)
                {
                    var c = game.Board.GetConnection(p, connection);
                    if (c.a != p.anchor && c.b != p.anchor) continue;
                    var target = p;
                    target.anchor = c.a == p.anchor ? c.b : c.a;
                    bool inside = game.Board.StepToAdjacentTile(ref target);
                    float dx = target.column - 4, dy = target.row - 2;
                    float distance = dx * dx + dy * dy + (inside ? 0 : 1000);
                    if (distance < bestDistance) { bestDistance = distance; best = rotation; }
                }
                game.RotateTile(true);
            }
            for (int i = 0; i < best; i++) game.RotateTile(true);
        }
    }
}
