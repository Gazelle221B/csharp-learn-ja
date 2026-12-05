using System.Collections.Generic;
using UnityEngine;
using F = CSharpLearn.Flow.DirectionalFlow;

namespace UnityVerify
{
    internal static class ScreenshotFlowDirectionalFlow
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("alignment", 1);
            yield return Shot("single-grid", 2);
            yield return Shot("dual-grid", 3);
        }

        static Screenshot Shot(string name, int mode) => new Screenshot(
            "flow/02-directional-flow/" + name, "GameView", 1040, 840,
            () => new GameObject("Directional Flow").AddComponent<F.FlowScene>(),
            play: true, playFrames: 5, beforePlayFrame: frame =>
            {
                var scene = Object.FindAnyObjectByType<F.FlowScene>();
                if (!scene) return;
                scene.AutomaticTime = false;
                scene.Configure(1.25f, mode != 2, mode >= 2 ? 3f : 10f, mode == 1 ? 2 : 0);
                if (mode >= 1)
                {
                    scene.Camera.transform.SetPositionAndRotation(new Vector3(0,10,0), Quaternion.Euler(90,0,0));
                    scene.Camera.orthographicSize = 5.25f;
                }
            });
    }
}
