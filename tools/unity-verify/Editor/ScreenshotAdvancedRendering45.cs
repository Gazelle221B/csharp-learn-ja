using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using AR04 = CSharpLearn.AdvancedRendering.Bloom;
using AR05 = CSharpLearn.AdvancedRendering.DepthOfField;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Advanced Rendering series, lessons 04 (bloom) and 05 (depth of field).
    // Both effects are renderer features. While a shot is captured, the two features are added to the default Universal
    // Renderer and HDR is turned on in the pipeline asset; both are put back (on the same assets) when the shot is done.
    // The verification renderer has no post-process data, so URP's own Bloom and Depth of Field would do nothing. For the
    // comparison panels the shot sets URP's bundled PostProcessData on the same renderer and puts the old value back afterwards.
    // The effects only act on cameras that carry their component, so the other cameras in a shot are not touched.
    internal static partial class ScreenshotRendering
    {
        internal static IEnumerable<Screenshot> AdvancedPostPlan()
        {
            yield return PostShot("04-bloom/iterations", BloomIterationPanels);
            yield return PostShot("04-bloom/threshold", BloomThresholdPanels);
            yield return PostShot("04-bloom/urp-comparison", BloomComparisonPanels);
            yield return PostShot("04-bloom/gameplay", BloomGameplay);
            yield return PostShot("05-depth-of-field/coc", CircleOfConfusionPanels);
            yield return PostShot("05-depth-of-field/bokeh-radius", BokehRadiusPanels);
            yield return PostShot("05-depth-of-field/urp-comparison", DepthOfFieldComparisonPanels);
            yield return PostShot("05-depth-of-field/gameplay", DepthOfFieldGameplay);
        }

        private static readonly List<ScriptableRendererFeature> postFeatures = new List<ScriptableRendererFeature>();
        private static UniversalRendererData postRenderer;
        private static UniversalRenderPipelineAsset postHdrPipeline;
        private static bool postPreviousHdr;
        private static PostProcessData postPreviousData;
        private const string UrpPostProcessDataPath = "Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset";

        private static Screenshot PostShot(string name, Action build) =>
            new Screenshot("advanced-rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 6, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    AddPostFeatures();
                    build();
                }, restoreWindow: RemovePostFeatures);

        private static void AddPostFeatures()
        {
            if (postRenderer != null || !(QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)) return;
            postHdrPipeline = pipeline;
            postPreviousHdr = pipeline.supportsHDR;
            pipeline.supportsHDR = true;
            using (var serialized = new SerializedObject(pipeline))
            {
                int index = serialized.FindProperty("m_DefaultRendererIndex").intValue;
                postRenderer = (UniversalRendererData)serialized.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue;
            }
            postPreviousData = postRenderer.postProcessData;
            if (postRenderer.postProcessData == null)
            {
                postRenderer.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>(UrpPostProcessDataPath);
                if (postRenderer.postProcessData == null) Debug.LogError("URP の PostProcessData が見つかりません: " + UrpPostProcessDataPath);
            }
            AddPostFeature<AR04.BloomEffectFeature>();
            AddPostFeature<AR05.DepthOfFieldEffectFeature>();
            postRenderer.SetDirty();
        }

        private static void AddPostFeature<T>() where T : ScriptableRendererFeature
        {
            var feature = ScriptableObject.CreateInstance<T>();
            feature.name = typeof(T).Name + " (screenshot)";
            feature.hideFlags = HideFlags.DontSave;
            postFeatures.Add(feature);
            postRenderer.rendererFeatures.Add(feature);
        }

        private static void RemovePostFeatures()
        {
            if (postRenderer != null)
            {
                foreach (var feature in postFeatures)
                {
                    postRenderer.rendererFeatures.Remove(feature);
                    if (feature != null) Object.DestroyImmediate(feature);
                }
                postRenderer.postProcessData = postPreviousData;
                postRenderer.SetDirty();
            }
            postFeatures.Clear();
            postRenderer = null;
            postPreviousData = null;
            if (postHdrPipeline != null) postHdrPipeline.supportsHDR = postPreviousHdr;
            postHdrPipeline = null;
        }

        // ---- Lesson 04 ----------------------------------------------------------------

        private static readonly float[] GlowRow = { 0.5f, 1f, 2f, 4f };

        // Glowing spheres stacked from top to bottom (for example brightness 0.5, 1, 2, 4) in front of a dark background, seen by one
        // panel camera. The panels are tall, so a column keeps every sphere and its glow inside the panel.
        private static Camera GlowRowPanel(int index, int count, float[] brightness)
        {
            var offset = new Vector3(index * 100f, 0f, 0f);
            for (int i = 0; i < brightness.Length; i++)
            {
                var sphere = AdvancedPrimitive(PrimitiveType.Sphere, AR04.AdvancedRendering04Scene.NewGlowMaterial(AR04.AdvancedRendering04Scene.GlowColor, brightness[i]),
                    offset + new Vector3(0f, ((brightness.Length - 1) * 0.5f - i) * 0.8f, 0f), Vector3.one * 0.5f);
                sphere.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
            }
            var camera = AdvancedPanelCamera(index, count, offset, new Vector3(0f, 0f, -5.2f), Vector3.zero, 40f);
            camera.backgroundColor = new Color32(8, 10, 16, 255);
            camera.allowHDR = true;
            camera.allowMSAA = false;
            return camera;
        }

        private static void BloomIterationPanels()
        {
            BackdropCamera();
            var panels = new (string title, string detail, int iterations)[]
            {
                ("1 iteration", "half size only: a thin rim", 1),
                ("3 iterations", "down to 1/8 and back", 3),
                ("6 iterations", "down to 1/64: a wide glow", 6),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var effect = GlowRowPanel(i, panels.Length, new[] { 4f }).gameObject.AddComponent<AR04.BloomEffect>();
                effect.iterations = panels[i].iterations;
                effect.softThreshold = 0f;
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("BLOOM  |  HALVE, BLUR, AND ADD BACK UP",
                "one sphere of brightness 4; threshold 1, soft knee 0, intensity 1");
            Footer("Each extra iteration halves the image once more, so the box filter reaches twice as far.");
        }

        private static void BloomThresholdPanels()
        {
            BackdropCamera();
            var panels = new (string title, string detail, float soft, bool debug)[]
            {
                ("Debug, soft knee 0", "only 2 and 4 pass threshold 1", 0f, true),
                ("Debug, soft knee 1", "1 and 0.5 leak in a little", 1f, true),
                ("Final, soft knee 0.5", "bloom added to the image", 0.5f, false),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var effect = GlowRowPanel(i, panels.Length, GlowRow).gameObject.AddComponent<AR04.BloomEffect>();
                effect.iterations = 5;
                effect.softThreshold = panels[i].soft;
                effect.debug = panels[i].debug;
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("BLOOM  |  THRESHOLD AND SOFT KNEE",
                "brightness 0.5, 1, 2, 4 from top to bottom; threshold 1, 5 iterations, intensity 1");
            Footer("Debug shows the bloom alone. The soft knee starts the bloom before the threshold instead of cutting it off.");
        }

        private static void BloomComparisonPanels()
        {
            BackdropCamera();
            var mine = GlowRowPanel(0, 2, GlowRow).gameObject.AddComponent<AR04.BloomEffect>();
            mine.iterations = 6;
            PanelLabels(0, 2, "BloomEffect (this lesson)", "box filter, 6 iterations, knee 0.5");

            var camera = GlowRowPanel(1, 2, GlowRow);
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            var volume = new GameObject("URP Bloom Volume").AddComponent<Volume>();
            volume.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            var bloom = profile.Add<UnityEngine.Rendering.Universal.Bloom>(true);
            bloom.threshold.value = 1f;
            bloom.intensity.value = 1f;
            volume.sharedProfile = profile;
            PanelLabels(1, 2, "URP Bloom (Volume)", "Gaussian, threshold 1, scatter 0.7");
            Caption("BLOOM  |  THIS LESSON vs. URP'S BLOOM",
                "the same four spheres (0.5, 1, 2, 4 from top to bottom); both with threshold 1 and intensity 1");
            Footer("URP blurs with a 9-tap Gaussian, blends mips by scatter, and fixes the soft knee at half the threshold.");
        }

        private static void BloomGameplay()
        {
            var root = new GameObject("Advanced Rendering 04");
            root.SetActive(false);
            root.AddComponent<AR04.AdvancedRendering04Scene>();
            root.SetActive(true);
            Caption("BLOOM  |  THE LESSON SCENE",
                "glowing spheres of brightness 0.5, 1, 1.5, 3, 6; threshold 1, soft knee 0.5, 4 iterations");
            Footer("AdvancedRendering04Scene: change the BloomEffect on the camera, or switch to URP's Bloom, while playing.");
        }

        // ---- Lesson 05 ----------------------------------------------------------------

        // The lesson 05 scene, moved far to the side, seen by its own camera in one panel. Only the first scene keeps its light.
        private static AR05.AdvancedRendering05Scene DepthOfFieldPanel(int index, int count, Action<AR05.AdvancedRendering05Scene> configure)
        {
            var root = new GameObject("Advanced Rendering 05 panel " + index);
            root.SetActive(false);
            root.transform.position = new Vector3(index * 200f, 0f, 0f);
            var scene = root.AddComponent<AR05.AdvancedRendering05Scene>();
            root.SetActive(true);
            scene.ViewCamera.rect = Panel(index, count);
            scene.ViewCamera.tag = "Untagged";
            if (index > 0) root.GetComponentInChildren<Light>().enabled = false;
            // Each panel reads only its own volume (one layer per panel).
            int layer = index + 1;
            scene.UrpVolume.gameObject.layer = layer;
            scene.ViewCamera.GetUniversalAdditionalCameraData().volumeLayerMask = 1 << layer;
            scene.ApplySettings();
            // Runs after ApplySettings, so a panel can still switch the effect off or change its values.
            configure?.Invoke(scene);
            return scene;
        }

        private static void CircleOfConfusionPanels()
        {
            BackdropCamera();
            DepthOfFieldPanel(0, 2, scene => scene.Effect.enabled = false);
            PanelLabels(0, 2, "Without the effect", "pillars at z = 3 to 15");
            DepthOfFieldPanel(1, 2, scene => scene.Effect.showCoC = true);
            PanelLabels(1, 2, "Show CoC", "white: behind focus, red: in front");
            Caption("DEPTH OF FIELD  |  CIRCLE OF CONFUSION FROM DEPTH",
                "focus distance 6, focus range 3: coc = clamp((depth - 6) / 3, -1, 1)");
            Footer("Black means in focus. Behind the focus the CoC grows brighter in white, in front of it in red.");
        }

        private static void BokehRadiusPanels()
        {
            BackdropCamera();
            var radii = new[] { 1f, 4f, 8f };
            for (int i = 0; i < radii.Length; i++)
            {
                float radius = radii[i];
                DepthOfFieldPanel(i, radii.Length, scene => scene.Effect.bokehRadius = radius);
                PanelLabels(i, radii.Length, $"Bokeh radius {radius:0}", radius < 2f ? "a plain blur" : "round bokeh discs");
            }
            Caption("DEPTH OF FIELD  |  BOKEH RADIUS",
                "focus distance 6, focus range 3; 22 samples on a disk, at half resolution");
            Footer("The radius is counted in half-resolution pixels; the far light dots turn into discs of that size.");
        }

        private static void DepthOfFieldComparisonPanels()
        {
            BackdropCamera();
            var panels = new (string title, string detail, AR05.DepthOfFieldSource source)[]
            {
                ("DepthOfFieldEffect", "this lesson: front and back", AR05.DepthOfFieldSource.Mine),
                ("URP Gaussian", "start 7, end 16: far side only", AR05.DepthOfFieldSource.UrpGaussian),
                ("URP Bokeh", "focus 6, f/1, 50 mm", AR05.DepthOfFieldSource.UrpBokeh),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var source = panels[i].source;
                DepthOfFieldPanel(i, panels.Length, scene =>
                {
                    scene.source = source;
                    scene.ApplySettings();
                });
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("DEPTH OF FIELD  |  THIS LESSON vs. URP'S DEPTH OF FIELD",
                "the same scene, focused at 6 in every panel");
            Footer("URP's Gaussian mode blurs only beyond a distance; its Bokeh mode takes the CoC from a lens (aperture, focal length).");
        }

        private static void DepthOfFieldGameplay()
        {
            var root = new GameObject("Advanced Rendering 05");
            root.SetActive(false);
            root.AddComponent<AR05.AdvancedRendering05Scene>();
            root.SetActive(true);
            CaptionStrips();
            Caption("DEPTH OF FIELD  |  THE LESSON SCENE",
                "focus distance 6, focus range 3, bokeh radius 4, medium kernel (22 samples)");
            Footer("AdvancedRendering05Scene: change the DepthOfFieldEffect on the camera, or switch to URP's Depth of Field, while playing.");
        }
    }
}
