using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.UIElements;
using UnityEngine.Rendering;
using A = CSharpLearn.CustomSRP.CustomRenderPipeline;
using B = CSharpLearn.CustomSRP.DrawCalls;
using C = CSharpLearn.CustomSRP.DirectionalLights;
using D = CSharpLearn.CustomSRP.DirectionalShadows;
using E = CSharpLearn.CustomSRP.BakedLight;
using F = CSharpLearn.CustomSRP.BakedLight.Editor;
using G = CSharpLearn.CustomSRP.ShadowMasks;
using H = CSharpLearn.CustomSRP.ShadowMasks.Editor;
using I = CSharpLearn.CustomSRP.LodAndReflections;
using J = CSharpLearn.CustomSRP.LodAndReflections.Editor;
using K = CSharpLearn.CustomSRP.ComplexMaps;
using L = CSharpLearn.CustomSRP.ComplexMaps.Editor;
using M = CSharpLearn.CustomSRP.PointAndSpotLights;
using N = CSharpLearn.CustomSRP.PointAndSpotLights.Editor;
using O = CSharpLearn.CustomSRP.PointAndSpotShadows;
using P = CSharpLearn.CustomSRP.PointAndSpotShadows.Editor;
using Q = CSharpLearn.CustomSRP.PostProcessing;
using R = CSharpLearn.CustomSRP.PostProcessing.Editor;
using S = CSharpLearn.CustomSRP.Hdr;
using T = CSharpLearn.CustomSRP.ColorGrading;
using U = CSharpLearn.CustomSRP.MultipleCameras;
using V = CSharpLearn.CustomSRP.Particles;
using W = CSharpLearn.CustomSRP.RenderScale;
using X = CSharpLearn.CustomSRP.Fxaa;

namespace UnityVerify
{
    internal static class ScreenshotCustomSRP
    {
        private static bool saved;
        private static RenderPipelineAsset previousDefault;
        private static RenderPipelineAsset previousQuality;
        private static bool previousBatcher;
        private static bool previousLinearLightIntensity;
        private static ShadowmaskMode previousShadowmaskMode;
        private static bool bakedSceneBuilt;
        private static bool shadowMasksSceneBuilt;
        private static bool reflectionsSceneBuilt;
        private static bool complexMapsSceneBuilt;
        private static bool localLightsSceneBuilt;
        private static bool localShadowsSceneBuilt;
        private static bool postProcessingSceneBuilt;
        private static readonly Dictionary<string, byte[]> samplingCaptures = new();

        internal static IEnumerable<Screenshot> Plan()
        {
            foreach (var shot in Lesson("01-custom-render-pipeline", new[] { "gameplay", "culling", "cameras" },
                mode => new GameObject("Custom SRP 01").AddComponent<A.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("02-draw-calls", new[] { "gameplay", "batcher", "instancing" },
                mode => new GameObject("Custom SRP 02").AddComponent<B.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("03-directional-lights", new[] { "gameplay", "directions", "colors" },
                mode => new GameObject("Custom SRP 03").AddComponent<C.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("04-directional-shadows", new[] { "gameplay", "shadows", "cascades" },
                mode => new GameObject("Custom SRP 04").AddComponent<D.CustomSRPScene>().SetPresentation(mode))) yield return shot;
            foreach (var shot in Lesson("05-baked-light", new[] { "gameplay", "lightmap", "probes" },
                mode => UnityEngine.Object.FindFirstObjectByType<E.CustomSRPScene>().SetPresentation(mode),
                PrepareBakedScene)) yield return shot;
            foreach (var shot in Lesson("06-shadow-masks", new[] { "gameplay", "distance", "mask" },
                mode => UnityEngine.Object.FindFirstObjectByType<G.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref shadowMasksSceneBuilt, H.ShadowMasksSceneBuilder.BuildAndBake,
                    H.ShadowMasksSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("07-lod-and-reflections", new[] { "gameplay", "lod", "reflections" },
                mode => UnityEngine.Object.FindFirstObjectByType<I.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref reflectionsSceneBuilt, J.LodAndReflectionsSceneBuilder.BuildAndBake,
                    J.LodAndReflectionsSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("08-complex-maps", new[] { "gameplay", "masks", "normals", "detail" },
                mode => UnityEngine.Object.FindFirstObjectByType<K.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref complexMapsSceneBuilt, L.ComplexMapsSceneBuilder.Build,
                    L.ComplexMapsSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("09-point-and-spot-lights", new[] { "gameplay", "point", "spot" },
                mode => UnityEngine.Object.FindFirstObjectByType<M.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref localLightsSceneBuilt, N.PointAndSpotLightsSceneBuilder.BuildAndBake,
                    N.PointAndSpotLightsSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("10-point-and-spot-shadows", new[] { "gameplay", "point", "spot" },
                mode => UnityEngine.Object.FindFirstObjectByType<O.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref localShadowsSceneBuilt, P.PointAndSpotShadowsSceneBuilder.BuildAndBake,
                    P.PointAndSpotShadowsSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("11-post-processing", new[] { "gameplay", "without-bloom", "threshold", "broad-bloom" },
                mode => UnityEngine.Object.FindFirstObjectByType<Q.CustomSRPScene>().SetPresentation(mode),
                () => OpenBakedScene(ref postProcessingSceneBuilt, R.PostProcessingSceneBuilder.BuildAndBake,
                    R.PostProcessingSceneBuilder.ScenePath))) yield return shot;
            foreach (var shot in Lesson("12-hdr", new[] { "gameplay", "ldr", "fireflies", "additive" },
                mode => StartRuntimeScene<S.CustomSRPScene, S.CustomRenderPipelineAsset>("12-hdr",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
            foreach (var shot in Lesson("13-color-grading", new[] { "gameplay", "ungraded", "exposure", "channel-mixer" },
                mode => StartRuntimeScene<T.CustomSRPScene, T.CustomRenderPipelineAsset>("13-color-grading",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
            foreach (var shot in Lesson("14-multiple-cameras", new[] { "gameplay", "split-screen", "overlay", "rendering-layers" },
                mode => StartRuntimeScene<U.CustomSRPScene, U.CustomRenderPipelineAsset>("14-multiple-cameras",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
            foreach (var shot in Lesson("15-particles", new[] { "gameplay", "flipbook", "soft-particles", "distortion" },
                mode => StartRuntimeScene<V.CustomSRPScene, V.CustomRenderPipelineAsset>("15-particles",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
            foreach (var shot in Lesson("16-render-scale", new[] { "gameplay", "half-scale", "bicubic", "double-scale" },
                mode => StartRuntimeScene<W.CustomSRPScene, W.CustomRenderPipelineAsset>("16-render-scale",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
            foreach (var shot in Lesson("17-fxaa", new[] { "gameplay", "without-fxaa", "subpixel", "high-quality" },
                mode => StartRuntimeScene<X.CustomSRPScene, X.CustomRenderPipelineAsset>("17-fxaa",
                    (scene, asset) => { scene.SourcePipeline = asset; scene.Presentation = mode; }))) yield return shot;
        }

        static void StartRuntimeScene<TScene, TAsset>(string slug, Action<TScene, TAsset> configure)
            where TScene : MonoBehaviour where TAsset : RenderPipelineAsset
        {
            var asset = AssetDatabase.LoadAssetAtPath<TAsset>($"Assets/CustomSRP/{slug}/Runtime/CustomRenderPipeline.asset");
            if (asset == null) throw new InvalidOperationException("Missing lesson pipeline asset for " + slug);
            var instance = new GameObject("Custom SRP " + slug);
            instance.SetActive(false);
            configure(instance.AddComponent<TScene>(), asset);
            instance.SetActive(true);
        }

        private static void PrepareBakedScene() => OpenBakedScene(ref bakedSceneBuilt,
            F.BakedLightSceneBuilder.BuildAndBake, F.BakedLightSceneBuilder.ScenePath);

        private static void OpenBakedScene(ref bool built, Action build, string path)
        {
            if (!built)
            {
                build();
                built = true;
            }
            EditorSceneManager.OpenScene(path);
        }

        private static IEnumerable<Screenshot> Lesson(string slug, string[] names, Action<int> build, Action prepare = null)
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
                        previousShadowmaskMode = QualitySettings.shadowmaskMode;
                        saved = true;
                        prepare?.Invoke();
                        // Runtime-built lessons use an empty marker scene; baked lessons retain their saved scene.
                        if (prepare == null) new GameObject("Custom SRP capture");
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
                    restoreWindow: RestoreActive,
                    afterCapture: slug is "16-render-scale" or "17-fxaa"
                        ? file => SaveSamplingComparison(file, slug, names[mode])
                        : slug == "12-hdr" && names[i] == "fireflies" ? SaveFireflyComparison : null);
            }
        }

        private static void SaveSamplingComparison(string file, string slug, string name)
        {
            samplingCaptures[slug + "/" + name] = File.ReadAllBytes(file);
            if (name == "gameplay") return;
            string reference = slug == "16-render-scale" && name == "bicubic" ? "half-scale" : "gameplay";
            var original = new Texture2D(2, 2);
            var changed = new Texture2D(2, 2);
            Texture2D comparison = null;
            try
            {
                original.LoadImage(samplingCaptures[slug + "/" + reference]);
                changed.LoadImage(samplingCaptures[slug + "/" + name]);
                if (original.width != changed.width || original.height != changed.height)
                    throw new InvalidOperationException("Sampling comparisons require matching Game View captures.");
                // Enlarge the same left-hand diagonal edges so sampling differences remain visible on phones.
                var crop = name == "subpixel"
                    ? new Rect(0.09f, 0.14f, 0.26f, 0.07f)
                    : new Rect(0.24f, 0.40f, 0.26f, 0.15f);
                int width = original.width;
                int panelHeight = Mathf.RoundToInt(width * crop.height / crop.width);
                int divider = Mathf.Max(1, width / 48);
                comparison = new Texture2D(width, panelHeight * 2 + divider, TextureFormat.RGB24, false);
                // Top is the reference, bottom is the named setting. Preserve individual source pixels.
                CopyPanel(original, panelHeight + divider);
                CopyPanel(changed, 0);
                var separator = new Color[width * divider];
                Array.Fill(separator, new Color32(36, 41, 53, 255));
                comparison.SetPixels(0, panelHeight, width, divider, separator);
                File.WriteAllBytes(file, comparison.EncodeToPNG());

                void CopyPanel(Texture2D source, int bottom)
                {
                    var pixels = new Color[width * panelHeight];
                    for (int y = 0; y < panelHeight; y++)
                    for (int x = 0; x < width; x++)
                    {
                        int sampleX = Mathf.Clamp(Mathf.FloorToInt((crop.x + (x + 0.5f) / width * crop.width) * source.width), 0, source.width - 1);
                        int sampleY = Mathf.Clamp(Mathf.FloorToInt((crop.y + (y + 0.5f) / panelHeight * crop.height) * source.height), 0, source.height - 1);
                        pixels[y * width + x] = source.GetPixel(sampleX, sampleY);
                    }
                    comparison.SetPixels(0, bottom, width, panelHeight, pixels);
                }
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(comparison);
                UnityEngine.Object.DestroyImmediate(changed);
                UnityEngine.Object.DestroyImmediate(original);
            }
            if (name is "double-scale" or "high-quality")
            {
                foreach (string key in new List<string>(samplingCaptures.Keys))
                    if (key.StartsWith(slug + "/", StringComparison.Ordinal)) samplingCaptures.Remove(key);
            }
        }

        private static void SaveFireflyComparison(string file)
        {
            // Gameplay has Fade Fireflies on. The comparison shot uses the same view with it off.
            var enabled = new Texture2D(2, 2);
            var disabled = new Texture2D(2, 2);
            Texture2D comparison = null;
            try
            {
                var gameplay = Path.Combine(Path.GetDirectoryName(file), "gameplay.png");
                if (!enabled.LoadImage(File.ReadAllBytes(gameplay)) || !disabled.LoadImage(File.ReadAllBytes(file)) ||
                    enabled.width != disabled.width || enabled.height != disabled.height)
                    throw new InvalidOperationException("The HDR comparison requires two matching Game View captures.");

                // The crop surrounds the row of white emitters between the colored strips.
                // Express its bottom-left coordinates in the reference Game View (1040 x 840).
                var crop = new Rect(472f / 1040f, 577f / 840f, 378f / 1040f, 164f / 840f);
                int width = enabled.width;
                int panelHeight = Mathf.RoundToInt(crop.height * enabled.height / crop.width);
                int divider = Mathf.Max(1, width / 48);
                comparison = new Texture2D(width, panelHeight * 2 + divider, TextureFormat.RGB24, false);
                CopyPanel(disabled, 0);
                CopyPanel(enabled, panelHeight + divider);
                var dividerPixels = new Color[width * divider];
                Array.Fill(dividerPixels, new Color32(36, 41, 53, 255));
                comparison.SetPixels(0, panelHeight, width, divider, dividerPixels);
                File.WriteAllBytes(file, comparison.EncodeToPNG());

                void CopyPanel(Texture2D source, int bottom)
                {
                    var pixels = new Color[width * panelHeight];
                    for (int y = 0; y < panelHeight; y++)
                    for (int x = 0; x < width; x++)
                        pixels[y * width + x] = source.GetPixelBilinear(
                            crop.x + (x + 0.5f) / width * crop.width,
                            crop.y + (y + 0.5f) / panelHeight * crop.height);
                    comparison.SetPixels(0, bottom, width, panelHeight, pixels);
                }
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(comparison);
                UnityEngine.Object.DestroyImmediate(disabled);
                UnityEngine.Object.DestroyImmediate(enabled);
            }
        }

        internal static void RestoreActive()
        {
            if (!saved) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            GraphicsSettings.lightsUseLinearIntensity = previousLinearLightIntensity;
            QualitySettings.shadowmaskMode = previousShadowmaskMode;
            saved = false;
        }
    }
}
