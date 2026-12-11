using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.UI;
using AR06 = CSharpLearn.AdvancedRendering.Fxaa;
using AR07 = CSharpLearn.AdvancedRendering.TriplanarMapping;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Advanced Rendering series, lessons 06 (FXAA) and 07 (triplanar mapping).
    // Lesson 06 is a renderer feature. While a lesson 06 shot is captured, the feature is added to the default Universal Renderer,
    // and URP's bundled PostProcessData is set on the same renderer when it has none (URP's own FXAA and SMAA need it). Both are
    // put back (on the same renderer) when the shot is done. MSAA comes from the render texture of a zoom panel
    // (RenderTexture.antiAliasing), so the pipeline asset's MSAA setting is not touched.
    // Zoom panels render a small render texture and show it four times larger with point filtering, so each pixel is a block.
    internal static partial class ScreenshotRendering
    {
        internal static IEnumerable<Screenshot> AdvancedAaPlan()
        {
            yield return AaShot("06-fxaa/debug-views", FxaaDebugPanels);
            yield return AaShot("06-fxaa/subpixel-zoom", FxaaSubpixelZoom);
            yield return AaShot("06-fxaa/urp-comparison", FxaaComparisonZoom);
            yield return AaShot("06-fxaa/gameplay", FxaaGameplay);
            yield return AdvancedShot("07-triplanar-mapping/uv-vs-triplanar", TriplanarUvPanels);
            yield return AdvancedShot("07-triplanar-mapping/weights", TriplanarWeightPanels);
            yield return AdvancedShot("07-triplanar-mapping/top-maps", TriplanarTopMapPanels);
            yield return AdvancedShot("07-triplanar-mapping/gameplay", TriplanarGameplay);
        }

        private static ScriptableRendererFeature aaFeature;
        private static UniversalRendererData aaRenderer;
        private static PostProcessData aaPreviousData;
        private static bool aaDataChanged;
        private static readonly List<RenderTexture> aaTextures = new List<RenderTexture>();

        private static Screenshot AaShot(string name, Action build) =>
            new Screenshot("advanced-rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 6, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    AddAaFeature();
                    build();
                }, restoreWindow: RemoveAaFeature);

        private static void AddAaFeature()
        {
            if (aaRenderer != null || !(QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)) return;
            using (var serialized = new SerializedObject(pipeline))
            {
                int index = serialized.FindProperty("m_DefaultRendererIndex").intValue;
                aaRenderer = (UniversalRendererData)serialized.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue;
            }
            aaPreviousData = aaRenderer.postProcessData;
            aaDataChanged = aaRenderer.postProcessData == null;
            if (aaDataChanged)
            {
                aaRenderer.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>(UrpPostProcessDataPath);
                if (aaRenderer.postProcessData == null) Debug.LogError("URP の PostProcessData が見つかりません: " + UrpPostProcessDataPath);
            }
            aaFeature = ScriptableObject.CreateInstance<AR06.FxaaEffectFeature>();
            aaFeature.name = "FxaaEffectFeature (screenshot)";
            aaFeature.hideFlags = HideFlags.DontSave;
            aaRenderer.rendererFeatures.Add(aaFeature);
            aaRenderer.SetDirty();
        }

        private static void RemoveAaFeature()
        {
            if (aaRenderer != null)
            {
                aaRenderer.rendererFeatures.Remove(aaFeature);
                if (aaDataChanged) aaRenderer.postProcessData = aaPreviousData;
                aaRenderer.SetDirty();
            }
            if (aaFeature != null) Object.DestroyImmediate(aaFeature);
            aaFeature = null;
            aaRenderer = null;
            aaPreviousData = null;
            aaDataChanged = false;
            foreach (var texture in aaTextures)
            {
                if (texture != null)
                {
                    texture.Release();
                    Object.DestroyImmediate(texture);
                }
            }
            aaTextures.Clear();
        }

        // ---- Lesson 06 ----------------------------------------------------------------

        // The lesson 06 scene, moved far to the side, seen by its own camera in one panel. Only the first scene keeps its light.
        private static AR06.AdvancedRendering06Scene FxaaScenePanel(int index, int count, Action<AR06.AdvancedRendering06Scene> configure)
        {
            var root = new GameObject("Advanced Rendering 06 panel " + index);
            root.SetActive(false);
            root.transform.position = new Vector3(index * 200f, 0f, 0f);
            var scene = root.AddComponent<AR06.AdvancedRendering06Scene>();
            root.SetActive(true);
            scene.ViewCamera.rect = Panel(index, count);
            scene.ViewCamera.tag = "Untagged";
            if (index > 0) root.GetComponentInChildren<Light>().enabled = false;
            configure?.Invoke(scene);
            scene.ApplySettings();
            return scene;
        }

        private static void FxaaDebugPanels()
        {
            BackdropCamera();
            var panels = new (string title, string detail, AR06.FxaaDebugView view)[]
            {
                ("FXAA (this lesson)", "the finished image", AR06.FxaaDebugView.Off),
                ("Debug: Contrast", "white: processed, black: skipped", AR06.FxaaDebugView.Contrast),
                ("Debug: Direction", "orange: horizontal, cyan: vertical", AR06.FxaaDebugView.Direction),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var view = panels[i].view;
                FxaaScenePanel(i, panels.Length, scene => scene.Effect.debugView = view);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("FXAA  |  WHICH PIXELS ARE PROCESSED, AND IN WHICH DIRECTION",
                "contrast threshold 0.0312, relative threshold 0.063, luminance calculated into alpha");
            Footer("Only pixels whose neighbors differ enough are processed. Horizontal edges blend up or down, vertical edges left or right.");
        }

        // A small set of edges per panel: a slanted bar, a thin tilted pole and a sphere in front of a dark wall.
        private static void ZoomSubject(Vector3 offset)
        {
            Material Lit(Color color) => AR06.AdvancedRendering06Scene.NewLitMaterial(color, 0.2f);
            AdvancedPrimitive(PrimitiveType.Quad, Lit(new Color(0.12f, 0.13f, 0.16f)), offset + new Vector3(0f, 0f, 1.5f), new Vector3(6f, 6f, 1f));
            var bar = AdvancedPrimitive(PrimitiveType.Cube, Lit(new Color(0.95f, 0.6f, 0.2f)), offset + new Vector3(0.05f, 0.35f, 0f), new Vector3(1.8f, 0.22f, 0.1f));
            bar.transform.rotation = Quaternion.Euler(0f, 0f, 24f);
            var pole = AdvancedPrimitive(PrimitiveType.Cube, Lit(new Color(0.95f, 0.95f, 0.9f)), offset + new Vector3(-0.42f, -0.1f, -0.1f), new Vector3(0.03f, 1.8f, 0.03f));
            pole.transform.rotation = Quaternion.Euler(0f, 0f, -7f);
            AdvancedPrimitive(PrimitiveType.Sphere, Lit(new Color(0.6f, 0.78f, 0.95f)), offset + new Vector3(0.35f, -0.45f, 0f), Vector3.one * 0.8f);
        }

        // Renders the zoom subject into a render texture a quarter of the panel's size and shows it in the panel with point filtering.
        private static Camera ZoomPanel(int index, int count, int msaa = 1)
        {
            var offset = new Vector3(index * 100f, 0f, 0f);
            ZoomSubject(offset);
            Rect rect = Panel(index, count);
            int width = Mathf.RoundToInt(rect.width * 1040f / 4f), height = Mathf.RoundToInt(rect.height * 840f / 4f);
            var texture = new RenderTexture(width, height, 24, RenderTextureFormat.ARGB32) { antiAliasing = msaa, filterMode = FilterMode.Point, name = "Zoom " + index };
            texture.Create();
            aaTextures.Add(texture);
            var camera = AdvancedPanelCamera(index, count, offset, new Vector3(0f, 0f, -4f), Vector3.zero, 30f);
            camera.rect = new Rect(0f, 0f, 1f, 1f);
            camera.targetTexture = texture;
            camera.allowMSAA = msaa > 1;
            camera.allowHDR = false;
            camera.backgroundColor = new Color32(30, 34, 42, 255);

            var canvas = new GameObject("Zoom canvas " + index, typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = -5;
            var image = new GameObject("Zoom " + index, typeof(RectTransform), typeof(RawImage));
            image.transform.SetParent(canvas.transform, false);
            image.GetComponent<RawImage>().texture = texture;
            var imageRect = image.GetComponent<RectTransform>();
            imageRect.anchorMin = new Vector2(rect.xMin, rect.yMin);
            imageRect.anchorMax = new Vector2(rect.xMax, rect.yMax);
            imageRect.offsetMin = Vector2.zero;
            imageRect.offsetMax = Vector2.zero;
            return camera;
        }

        private static void FxaaSubpixelZoom()
        {
            BackdropCamera();
            var light = new GameObject("Directional Light", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(35f, -30f, 0f);
            var panels = new (string title, string detail, bool effect, float subpixel)[]
            {
                ("No anti-aliasing", "hard stair steps", false, 0f),
                ("FXAA, subpixel 0", "edge search only", true, 0f),
                ("FXAA, subpixel 1", "plus the 3 x 3 neighborhood", true, 1f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var camera = ZoomPanel(i, panels.Length);
                if (panels[i].effect)
                {
                    var effect = camera.gameObject.AddComponent<AR06.FxaaEffect>();
                    effect.subpixelBlending = panels[i].subpixel;
                }
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("FXAA  |  ZOOMED 4x: SUBPIXEL BLENDING",
                "a slanted bar, a thin pole and a sphere; each block is one pixel of the rendered image");
            Footer("Edge search smooths long stair steps. Subpixel blending also softens thin lines and single-pixel bumps.");
        }

        private static void FxaaComparisonZoom()
        {
            BackdropCamera();
            var light = new GameObject("Directional Light", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(35f, -30f, 0f);
            var panels = new (string title, string detail, AR06.AntiAliasingSource source)[]
            {
                ("FXAA (this lesson)", "default settings", AR06.AntiAliasingSource.ThisLesson),
                ("URP FXAA", "camera Anti-aliasing", AR06.AntiAliasingSource.UrpFxaa),
                ("URP SMAA", "quality High", AR06.AntiAliasingSource.UrpSmaa),
                ("MSAA 4x", "4 samples per pixel", AR06.AntiAliasingSource.Msaa),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var source = panels[i].source;
                var camera = ZoomPanel(i, panels.Length, source == AR06.AntiAliasingSource.Msaa ? 4 : 1);
                var data = camera.GetUniversalAdditionalCameraData();
                if (source == AR06.AntiAliasingSource.ThisLesson) camera.gameObject.AddComponent<AR06.FxaaEffect>();
                data.renderPostProcessing = source == AR06.AntiAliasingSource.UrpFxaa || source == AR06.AntiAliasingSource.UrpSmaa;
                data.antialiasing = source switch
                {
                    AR06.AntiAliasingSource.UrpFxaa => AntialiasingMode.FastApproximateAntialiasing,
                    AR06.AntiAliasingSource.UrpSmaa => AntialiasingMode.SubpixelMorphologicalAntiAliasing,
                    _ => AntialiasingMode.None,
                };
                data.antialiasingQuality = AntialiasingQuality.High;
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("FXAA  |  ZOOMED 4x: THIS LESSON vs. URP",
                "the same edges with four ways to smooth them");
            Footer("FXAA and SMAA only see the finished image. MSAA tests coverage 4 times per pixel, so thin lines keep their shape.");
        }

        private static void FxaaGameplay()
        {
            var root = new GameObject("Advanced Rendering 06");
            root.SetActive(false);
            root.AddComponent<AR06.AdvancedRendering06Scene>();
            root.SetActive(true);
            CaptionStrips();
            Caption("FXAA  |  THE LESSON SCENE",
                "thin poles, a slanted board, a sphere and a low-contrast box; FXAA with the default settings");
            Footer("AdvancedRendering06Scene: change the FxaaEffect on the camera, or switch to URP's FXAA, SMAA or MSAA, while playing.");
        }

        // ---- Lesson 07 ----------------------------------------------------------------

        private static Material TriplanarPanelMaterial(Texture albedo, Texture mohs, Texture normal, float exponent, AR07.TriplanarDebugView view)
        {
            var material = AR07.AdvancedRendering07Scene.NewMaterial();
            AR07.AdvancedRendering07Scene.SetMaps(material, albedo, mohs, normal);
            AR07.AdvancedRendering07Scene.SetTopMaps(material, false, albedo, mohs, normal);
            AR07.AdvancedRendering07Scene.SetBlend(material, 1f, 0.25f, exponent, 0.5f);
            AR07.AdvancedRendering07Scene.SetDebugView(material, view);
            return material;
        }

        private static void TriplanarUvPanels()
        {
            BackdropCamera();
            AdvancedLight(new Vector3(40f, -35f, 0f), true);
            var pattern = AR07.TriplanarTextures.TestPattern();
            var mohs = AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.PlainMohs, true);
            var normals = AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.FlatNormal, true);
            for (int i = 0; i < 2; i++)
            {
                Material material;
                if (i == 0)
                {
                    material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                    material.SetTexture("_BaseMap", pattern);
                    material.SetFloat("_Smoothness", 0.3f);
                }
                else
                {
                    material = TriplanarPanelMaterial(pattern, mohs, normals, 8f, AR07.TriplanarDebugView.Off);
                }
                var offset = new Vector3(i * 100f, 0f, 0f);
                var box = AdvancedPrimitive(PrimitiveType.Cube, material, offset + new Vector3(-0.2f, 0.5f, 0.6f), new Vector3(2.6f, 1f, 1f));
                box.transform.rotation = Quaternion.Euler(0f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Sphere, material, offset + new Vector3(0.4f, 0.85f, -1.1f), Vector3.one * 1.7f);
                AdvancedPanelCamera(i, 2, offset, new Vector3(2.6f, 3.4f, -4.2f), new Vector3(0f, 0.5f, 0f), 45f);
            }
            PanelLabels(0, 2, "URP Lit: the mesh's UV", "stretched on the long box, pinched on the sphere");
            PanelLabels(1, 2, "Triplanar: world position", "the same size everywhere, F never mirrored");
            Caption("TRIPLANAR MAPPING  |  UV vs. THREE PLANAR PROJECTIONS",
                "the same test texture (4 x 4 cells, F in the lower-left cell); map scale 1, blend exponent 8");
            Footer("The box is 2.6 long. With UV the texture is stretched to fit; projected from the world, 1 unit is always 1 texture.");
        }

        private static void TriplanarWeightPanels()
        {
            BackdropCamera();
            var white = AR07.TriplanarTextures.Solid(Color.white, true);
            var mohs = AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.PlainMohs, true);
            var normals = AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.FlatNormal, true);
            var panels = new (string title, string detail, float offset, float exponent)[]
            {
                ("Offset 0, exponent 1", "|normal| divided by its sum", 0f, 1f),
                ("Offset 0.25, exponent 2", "the defaults", 0.25f, 2f),
                ("Offset 0.25, exponent 8", "narrow blend regions", 0.25f, 8f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var material = TriplanarPanelMaterial(white, mohs, normals, panels[i].exponent, AR07.TriplanarDebugView.Weights);
                AR07.AdvancedRendering07Scene.SetBlend(material, 1f, panels[i].offset, panels[i].exponent, 0.5f);
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Sphere, material, offset + new Vector3(0f, 1.25f, 0f), Vector3.one * 1.6f);
                var box = AdvancedPrimitive(PrimitiveType.Cube, material, offset + new Vector3(0f, -0.55f, 0f), Vector3.one * 1.1f);
                box.transform.rotation = Quaternion.Euler(0f, 30f, 0f);
                var camera = AdvancedPanelCamera(i, panels.Length, offset, new Vector3(2.2f, 2.8f, -4.6f), new Vector3(0f, 0.3f, 0f), 42f);
                camera.backgroundColor = new Color32(36, 40, 48, 255);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("TRIPLANAR MAPPING  |  BLEND WEIGHTS AS COLORS",
                "red: X projection (YZ plane), green: Y projection (XZ plane), blue: Z projection (XY plane)");
            Footer("Each weight comes from one component of the normal; the three always add up to 1. Higher exponents narrow the mix.");
        }

        private static void TriplanarTopMapPanels()
        {
            BackdropCamera();
            AdvancedLight(new Vector3(42f, -40f, 0f), true);
            var stones = AR07.TriplanarTextures.Stones();
            var grass = AR07.TriplanarTextures.Grass();
            for (int i = 0; i < 2; i++)
            {
                var material = AR07.AdvancedRendering07Scene.NewMaterial();
                AR07.AdvancedRendering07Scene.SetMaps(material, stones.albedo, stones.mohs, stones.normal);
                AR07.AdvancedRendering07Scene.SetTopMaps(material, i == 1, grass.albedo, grass.mohs, grass.normal);
                AR07.AdvancedRendering07Scene.SetBlend(material, 0.5f, 0.25f, 4f, 0.5f);
                AR07.AdvancedRendering07Scene.SetDebugView(material, AR07.TriplanarDebugView.Off);
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Cube, material, offset + new Vector3(0f, -0.25f, 0f), new Vector3(5f, 0.5f, 5f));
                AdvancedPrimitive(PrimitiveType.Sphere, material, offset + new Vector3(-0.7f, 0.8f, 0.4f), Vector3.one * 1.6f);
                var box = AdvancedPrimitive(PrimitiveType.Cube, material, offset + new Vector3(0.9f, 0.6f, -0.4f), Vector3.one * 1.2f);
                box.transform.rotation = Quaternion.Euler(0f, 25f, 0f);
                AdvancedPanelCamera(i, 2, offset, new Vector3(1.5f, 3.6f, -4.8f), new Vector3(0f, 0.4f, 0f), 45f);
            }
            PanelLabels(0, 2, "Stones on every side", "Separate Top Maps off");
            PanelLabels(1, 2, "Grass on top", "only where normal.y > 0, for the Y projection");
            Caption("TRIPLANAR MAPPING  |  SEPARATE TOP MAPS",
                "generated stone and grass maps; map scale 0.5, offset 0.25, exponent 4");
            Footer("Upward faces swap the Y projection to the top maps, so the sides stay stone and the grass follows the slope.");
        }

        private static void TriplanarGameplay()
        {
            var root = new GameObject("Advanced Rendering 07");
            root.SetActive(false);
            root.AddComponent<AR07.AdvancedRendering07Scene>();
            root.SetActive(true);
            CaptionStrips();
            Caption("TRIPLANAR MAPPING  |  THE LESSON SCENE",
                "one material without UV: stones on the sides, grass on top; map scale 0.5, offset 0.25, exponent 2");
            Footer("AdvancedRendering07Scene: change the blend settings, the top maps or the debug view while playing.");
        }
    }
}
