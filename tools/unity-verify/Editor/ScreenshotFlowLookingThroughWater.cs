using System.Collections.Generic;
using UnityEngine;
using W = CSharpLearn.Flow.LookingThroughWater;

namespace UnityVerify
{
    internal static class ScreenshotFlowLookingThroughWater
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("scenery", 0);
            yield return Shot("fog", 1);
            yield return Shot("refraction", 2);
            yield return Shot("gameplay", 3);
        }

        static Screenshot Shot(string name, int stage) => new Screenshot(
            "flow/04-looking-through-water/" + name, "GameView", 1040, 840,
            () => new GameObject("Looking Through Water").AddComponent<W.WaterScene>(),
            play: true, playFrames: 5, beforePlayFrame: frame =>
            {
                if (frame != 0) return;
                var scene = Object.FindAnyObjectByType<W.WaterScene>();
                scene.AutomaticTime = false;
                scene.Build();
                scene.SetStage(stage);
            });
    }
}
