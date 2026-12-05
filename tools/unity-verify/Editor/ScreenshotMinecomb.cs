using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using M = CSharpLearn.Prototypes.Minecomb;

namespace UnityVerify
{
    internal static class ScreenshotMinecomb
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("marks", 1);
            yield return Shot("failure", 2);
            yield return Shot("success", 3);
        }

        static Screenshot Shot(string name, int stage) => new Screenshot(
            "prototypes/02-minecomb/" + name, "GameView", 1000, 760, Prepare,
            play: true, playFrames: 2, beforePlayFrame: frame =>
            {
                var game = Object.FindFirstObjectByType<M.Game>();
                if (frame != 0)
                {
                    var expectedState = stage == 2 ? M.GameState.Failure : stage == 3 ? M.GameState.Success : M.GameState.Playing;
                    string expectedText = stage == 2 ? "FAILURE" : stage == 3 ? "SUCCESS" : stage == 1 ? "6" : "7";
                    if (game.State != expectedState || game.StatusText != expectedText)
                        throw new System.InvalidOperationException($"Minecomb {name}: expected {expectedState}/{expectedText}, got {game.State}/{game.StatusText}");
                    return;
                }
                game.Configure(5, 9, 7, 123);
                game.Board.SetMines(6, 8, 16, 17, 26, 34, 44);
                game.PerformAction(0, true);
                if (stage == 1)
                {
                    game.PerformAction(8, false);
                    game.PerformAction(17, false);
                    game.PerformAction(17, false);
                }
                if (stage == 2)
                {
                    // A wrong sure mark remains visible after losing.
                    game.PerformAction(7, false);
                    game.PerformAction(8, true);
                }
                if (stage == 3)
                {
                    for (int i = 0; i < game.Board.CellCount && game.State == M.GameState.Playing; i++)
                        if ((game.Board[i] & M.CellState.Mine) == 0) game.PerformAction(i, true);
                }
                game.Visualization.Refresh();
            });

        static void Prepare()
        {
            var camera = ScreenshotScene.Camera(new Vector3(0f, 80f, -15f), Vector3.zero, 32f);
            camera.backgroundColor = new Color32(9, 13, 21, 255);
            camera.allowHDR = true;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            var volume = new GameObject("Bloom").AddComponent<Volume>();
            volume.isGlobal = true;
            volume.sharedProfile = ScriptableObject.CreateInstance<VolumeProfile>();
            var bloom = volume.sharedProfile.Add<Bloom>();
            bloom.intensity.Override(0.22f);
            bloom.threshold.Override(1f);
            var tonemapping = volume.sharedProfile.Add<Tonemapping>();
            tonemapping.mode.Override(TonemappingMode.ACES);
            new GameObject("Minecomb").AddComponent<M.Game>();
        }
    }
}
