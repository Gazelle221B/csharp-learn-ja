using System.Collections.Generic;
using UnityEngine;
using W = CSharpLearn.Flow.Waves;

namespace UnityVerify
{
    internal static class ScreenshotFlowWaves
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("sine", 0);
            yield return Shot("gerstner", 1);
            yield return Shot("direction", 2);
            yield return Shot("gameplay", 3);
        }

        static Screenshot Shot(string name, int mode) => new Screenshot(
            "flow/03-waves/" + name, "GameView", 1040, 840,
            () => new GameObject("Waves lesson").AddComponent<W.WaveSurface>(),
            play: true, playFrames: 5, beforePlayFrame: frame =>
            {
                if (frame != 0) return;
                W.WaveSurface surface = Object.FindAnyObjectByType<W.WaveSurface>();
                surface.Animate = false;
                surface.PreviewTime = 0.65f;
                surface.SineOnly = mode == 0;
                if (mode < 3)
                {
                    surface.WaveB.z = 0f;
                    surface.WaveC.z = 0f;
                }
                if (mode == 2) surface.WaveA = new Vector4(1, 1, 0.5f, 10);
                surface.Material.SetFloat("_Smoothness", 0.72f);
                surface.View.orthographicSize = 12.5f;
                surface.Apply();
            });
    }
}
