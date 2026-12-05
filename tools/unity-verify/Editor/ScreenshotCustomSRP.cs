using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEditor;
using UnityEngine.UIElements;
using UnityEngine.Rendering;
using A = CSharpLearn.CustomSRP.CustomRenderPipeline;
using B = CSharpLearn.CustomSRP.DrawCalls;
using C = CSharpLearn.CustomSRP.DirectionalLights;

namespace UnityVerify
{
    internal static class ScreenshotCustomSRP
    {
        private static bool saved;
        private static RenderPipelineAsset previousDefault;
        private static RenderPipelineAsset previousQuality;
        private static bool previousBatcher;
        private static bool previousLinearLightIntensity;

        internal static IEnumerable<Screenshot> Plan()
        {
            foreach (var shot in Lesson("01-custom-render-pipeline", new[] { "gameplay", "culling", "cameras" },
                mode => new GameObject("Custom SRP 01").AddComponent<A.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("02-draw-calls", new[] { "gameplay", "batcher", "instancing" },
                mode => new GameObject("Custom SRP 02").AddComponent<B.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("03-directional-lights", new[] { "gameplay", "directions", "colors" },
                mode => new GameObject("Custom SRP 03").AddComponent<C.CustomSRPScene>().SetPresentation(mode))) yield return shot;
        }

        private static IEnumerable<Screenshot> Lesson(string slug, string[] names, Action<int> build)
        {
            for (int i = 0; i < names.Length; i++)
            {
                int mode = i;
                EditorWindow captureWindow = null;
                yield return new Screenshot("custom-srp/" + slug + "/" + names[i], "GameView", 1040, 840,
                    () =>
                    {
                        previousDefault = GraphicsSettings.defaultRenderPipeline;
                        previousQuality = QualitySettings.renderPipeline;
                        previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
                        previousLinearLightIntensity = GraphicsSettings.lightsUseLinearIntensity;
                        saved = true;
                        // Build in Play mode. The saved scene must retain the existing project pipeline.
                        new GameObject("Custom SRP capture");
                    }, play: true, playFrames: 8,
                    configureWindow: window =>
                    {
                        captureWindow = window;
                        using var serialized = new SerializedObject(window);
                        var stats = serialized.FindProperty("m_Stats");
                        if (stats == null) throw new InvalidOperationException("GameView statistics toggle was not found.");
                        stats.boolValue = slug == "02-draw-calls";
                        serialized.ApplyModifiedPropertiesWithoutUndo();
                    },
                    beforePlayFrame: frame =>
                    {
                        if (frame == 0) build(mode);
                        if (captureWindow != null)
                            captureWindow.rootVisualElement.Q<Foldout>("DrawsFoldout")?.SetValueWithoutNotify(true);
                    },
                    restoreWindow: RestoreActive);
            }
        }

        internal static void RestoreActive()
        {
            if (!saved) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            GraphicsSettings.lightsUseLinearIntensity = previousLinearLightIntensity;
            saved = false;
        }
    }
}
