using System.Collections.Generic;
using UnityEngine;
using F = CSharpLearn.Flow.TextureDistortion;

namespace UnityVerify
{
    internal static class ScreenshotFlowTextureDistortion
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            string[] names = { "gameplay", "grid", "phases", "flow-map" };
            for (int i = 0; i < names.Length; i++)
            {
                int mode = i;
                yield return new Screenshot("flow/01-texture-distortion/" + names[i], "GameView", 1040, 840,
                    () => new GameObject("Flow Texture Distortion").AddComponent<F.FlowScene>(),
                    play: true, playFrames: 7, beforePlayFrame: frame =>
                    {
                        if (frame != 0) return;
                        var scene = Object.FindAnyObjectByType<F.FlowScene>();
                        scene.AutomaticTime = false;
                        scene.SetPresentation(mode);
                    });
            }
        }
    }
}
