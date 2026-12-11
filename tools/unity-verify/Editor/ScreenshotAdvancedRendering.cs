using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using AR01 = CSharpLearn.AdvancedRendering.FlatWireframe;
using AR02 = CSharpLearn.AdvancedRendering.Tessellation;
using AR03 = CSharpLearn.AdvancedRendering.SurfaceDisplacement;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Advanced Rendering series, lessons 01 (flat and wireframe shading), 02 (tessellation) and 03 (surface displacement).
    // Reuses the Rendering helpers (Caption, Footer, ScreenLabel, Panel, BackdropCamera), so it is another part of ScreenshotRendering.
    // Comparisons put one copy of the subject per panel far apart, each with its own camera; only the first copy's light is kept.
    internal static partial class ScreenshotRendering
    {
        internal static IEnumerable<Screenshot> AdvancedPlan()
        {
            yield return AdvancedShot("01-flat-and-wireframe-shading/flat-shading", FlatShadingPanels);
            yield return AdvancedShot("01-flat-and-wireframe-shading/wireframe-thickness", WireframeThicknessPanels);
            yield return AdvancedShot("01-flat-and-wireframe-shading/wireframe-distance", WireframeDistancePanels);
            yield return AdvancedShot("01-flat-and-wireframe-shading/gameplay", FlatWireframeGameplay);
            yield return AdvancedShot("02-tessellation/uniform-factors", UniformFactorPanels);
            yield return AdvancedShot("02-tessellation/partitioning", PartitioningPanels);
            yield return AdvancedShot("02-tessellation/edge-length", EdgeLengthShot);
            yield return AdvancedShot("02-tessellation/gameplay", TessellationGameplay);
            yield return AdvancedShot("03-surface-displacement/strength", DisplacementStrengthPanels);
            yield return AdvancedShot("03-surface-displacement/normals", DisplacementNormalPanels);
            yield return AdvancedShot("03-surface-displacement/culling-bias", CullingBiasPanels);
            yield return AdvancedShot("03-surface-displacement/gameplay", DisplacementGameplay);
        }

        private static Screenshot AdvancedShot(string name, Action build) =>
            new Screenshot("advanced-rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                });

        // One panel: a camera at offset + eye looking at offset + target, drawing into panel index of count.
        private static Camera AdvancedPanelCamera(int index, int count, Vector3 offset, Vector3 eye, Vector3 target, float fieldOfView = 45f)
        {
            var camera = new GameObject("Panel camera " + index, typeof(Camera)).GetComponent<Camera>();
            camera.transform.position = offset + eye;
            camera.transform.LookAt(offset + target);
            camera.fieldOfView = fieldOfView;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 60f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color32(36, 48, 66, 255);
            camera.rect = Panel(index, count);
            return camera;
        }

        private static void AdvancedLight(Vector3 euler, bool shadows)
        {
            var light = new GameObject("Directional Light", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(euler);
            light.shadows = shadows ? LightShadows.Soft : LightShadows.None;
        }

        private static GameObject AdvancedPrimitive(PrimitiveType type, Material material, Vector3 position, Vector3 scale)
        {
            GameObject created = GameObject.CreatePrimitive(type);
            created.transform.position = position;
            created.transform.localScale = scale;
            Object.DestroyImmediate(created.GetComponent<Collider>());
            created.GetComponent<Renderer>().sharedMaterial = material;
            return created;
        }

        private static void PanelLabels(int index, int count, string title, string detail)
        {
            ScreenLabel(new Vector2((index + 0.5f) / count, 0.79f), title, 17);
            ScreenLabel(new Vector2((index + 0.5f) / count, 0.14f), detail, 15);
        }

        // ---- Lesson 01 ----------------------------------------------------------------

        private static readonly Color SphereColor = new Color(0.95f, 0.62f, 0.32f);
        private static readonly Color WireColor = new Color(0.08f, 0.1f, 0.16f);

        private static void FlatShadingPanels()
        {
            BackdropCamera();
            AdvancedLight(AR01.AdvancedRendering01Scene.LightEuler, false);
            Shader flat = Shader.Find(AR01.AdvancedRendering01Scene.FlatShadingShaderName);
            Shader wire = Shader.Find(AR01.AdvancedRendering01Scene.WireframeShaderName);
            var panels = new (string title, string detail, Func<Material> material)[]
            {
                ("Smooth", "vertex normals, blended", () =>
                {
                    var m = AR01.AdvancedRendering01Scene.NewMaterial(flat, "Smooth", SphereColor);
                    AR01.AdvancedRendering01Scene.SetFlatShading(m, false);
                    return m;
                }),
                ("Flat: ddx, ddy", "cross(ddy(pos), ddx(pos))", () =>
                {
                    var m = AR01.AdvancedRendering01Scene.NewMaterial(flat, "Flat", SphereColor);
                    AR01.AdvancedRendering01Scene.SetFlatShading(m, true);
                    return m;
                }),
                ("Flat: geometry", "one normal per triangle", () =>
                {
                    var m = AR01.AdvancedRendering01Scene.NewMaterial(wire, "Geometry", SphereColor);
                    AR01.AdvancedRendering01Scene.SetWireframe(m, SphereColor, 1f, 1f);
                    return m;
                }),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Sphere, panels[i].material(), offset, Vector3.one * 2f);
                AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 0.5f, -5.4f), Vector3.zero);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("FLAT SHADING  |  ONE NORMAL PER TRIANGLE",
                "the same sphere mesh: blended vertex normals vs. a normal from the triangle itself");
            Footer("ddx, ddy works everywhere (also Metal); the geometry version needs #pragma require geometry.");
        }

        private static Material WireMaterial(float thickness, float smoothing)
        {
            var m = AR01.AdvancedRendering01Scene.NewMaterial(Shader.Find(AR01.AdvancedRendering01Scene.WireframeShaderName),
                "Wireframe", new Color(0.93f, 0.9f, 0.82f));
            AR01.AdvancedRendering01Scene.SetWireframe(m, WireColor, thickness, smoothing);
            return m;
        }

        private static void WireframeThicknessPanels()
        {
            BackdropCamera();
            AdvancedLight(AR01.AdvancedRendering01Scene.LightEuler, false);
            var panels = new (string title, string detail, float thickness, float smoothing)[]
            {
                ("Thickness 0, smoothing 1", "a thin, soft line", 0f, 1f),
                ("Thickness 1, smoothing 1", "the default", 1f, 1f),
                ("Thickness 3, smoothing 0.5", "a bold, crisp line", 3f, 0.5f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Sphere, WireMaterial(panels[i].thickness, panels[i].smoothing), offset, Vector3.one * 2f);
                AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 0.5f, -5.4f), Vector3.zero);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("WIREFRAME  |  THICKNESS AND SMOOTHING IN SCREEN PIXELS",
                "barycentric coordinates from the geometry program, measured with fwidth");
            Footer("smoothstep(thickness, thickness + smoothing, barys): both values count pixels, not world units.");
        }

        private static void WireframeDistancePanels()
        {
            BackdropCamera();
            AdvancedLight(AR01.AdvancedRendering01Scene.LightEuler, false);
            var panels = new (string title, string detail, float distance)[]
            {
                ("Distance 5", "big triangles", 5f),
                ("Distance 10", "half the size on screen", 10f),
                ("Distance 20", "a quarter of the size", 20f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Sphere, WireMaterial(1f, 1f), offset, Vector3.one * 2f);
                AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 0f, -panels[i].distance), Vector3.zero);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("WIREFRAME  |  THE LINE KEEPS ITS PIXEL WIDTH",
                "the same material (thickness 1, smoothing 1) seen from three distances");
            Footer("fwidth grows as triangles shrink on screen, so the lines stay the same number of pixels wide.");
        }

        private static void FlatWireframeGameplay()
        {
            var root = new GameObject("Advanced Rendering 01");
            root.SetActive(false);
            var scene = root.AddComponent<AR01.AdvancedRendering01Scene>();
            scene.spinSpeed = 0f;
            root.SetActive(true);
            Caption("FLAT AND WIREFRAME SHADING  |  THE LESSON SCENE",
                "left: smooth  |  middle: flat from ddx, ddy  |  right: flat wireframe from a geometry program");
            Footer("AdvancedRendering01Scene: change wireframe color, thickness and smoothing in the Inspector while playing.");
        }

        // ---- Lesson 02 ----------------------------------------------------------------

        private static Material TessellationMaterial(AR02.TessellationMode mode, float factor, AR02.Partitioning partitioning)
        {
            var m = AR02.AdvancedRendering02Scene.NewMaterial(Shader.Find(AR02.AdvancedRendering02Scene.ShaderName), "Tessellation",
                new Color(0.93f, 0.9f, 0.82f));
            AR02.AdvancedRendering02Scene.SetMode(m, mode);
            AR02.AdvancedRendering02Scene.SetPartitioning(m, partitioning);
            m.SetFloat(AR02.AdvancedRendering02Scene.TessellationUniformId, factor);
            return m;
        }

        private static void QuadPanels(string title, string detail, string footer,
            params (string title, string detail, Material material)[] panels)
        {
            BackdropCamera();
            AdvancedLight(new Vector3(20f, -20f, 0f), false);
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Quad, panels[i].material, offset, new Vector3(2f, 2f, 1f));
                // Narrow panels: move back until the 2 x 2 quad fits the panel width with a small margin.
                AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 0f, panels.Length > 3 ? -6.6f : -5f), Vector3.zero);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption(title, detail);
            Footer(footer);
        }

        private static void UniformFactorPanels()
        {
            var panels = new List<(string, string, Material)>();
            int[] triangles = { 2, 12, 26, 48 };
            for (int n = 1; n <= 4; n++)
            {
                panels.Add(($"Factor {n}", $"{triangles[n - 1]} triangles",
                    TessellationMaterial(AR02.TessellationMode.Uniform, n, AR02.Partitioning.Integer)));
            }
            QuadPanels("TESSELLATION  |  ONE FACTOR FOR EVERY EDGE AND THE INSIDE",
                "a quad (two triangles) with the uniform factor 1, 2, 3 and 4, integer partitioning",
                "Each edge is cut into n pieces; the inside is filled with rings of smaller triangles.",
                panels.ToArray());
        }

        private static void PartitioningPanels()
        {
            QuadPanels("PARTITIONING  |  THE SAME FACTOR 2.5, THREE WAYS TO COUNT",
                "integer rounds up; fractional_odd and fractional_even add pieces that grow smoothly",
                "fractional_odd is what the lesson uses: no sudden jump when the factor changes.",
                ("integer", "rounded up to 3", TessellationMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.Integer)),
                ("fractional_odd", "3 pieces, 2 of them short", TessellationMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.FractionalOdd)),
                ("fractional_even", "4 pieces, 2 of them short", TessellationMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.FractionalEven)));
        }

        private static void EdgeLengthShot()
        {
            BackdropCamera();
            AdvancedLight(new Vector3(50f, -30f, 0f), false);
            Material material = TessellationMaterial(AR02.TessellationMode.Edge, 1f, AR02.Partitioning.FractionalOdd);
            material.SetFloat(AR02.AdvancedRendering02Scene.TessellationEdgeLengthId, 60f);
            material.SetFloat(AR02.AdvancedRendering02Scene.WireframeThicknessId, 0.5f);
            AdvancedPrimitive(PrimitiveType.Plane, material, Vector3.zero, new Vector3(1f, 1f, 2f));
            var camera = AdvancedPanelCamera(0, 1, Vector3.zero, new Vector3(0f, 1.6f, -9.5f), new Vector3(0f, 0f, -2f), 55f);
            camera.rect = new Rect(0f, 0.1f, 1f, 0.74f);
            Caption("EDGE LENGTH  |  THE FACTOR COMES FROM THE SCREEN",
                "one plane, Tessellation Edge Length 60: each edge is cut into pieces of about 60 pixels");
            Footer("Near edges look long on screen and get many pieces; far edges get few.");
        }

        private static void TessellationGameplay()
        {
            var root = new GameObject("Advanced Rendering 02");
            root.SetActive(false);
            root.AddComponent<AR02.AdvancedRendering02Scene>();
            root.SetActive(true);
            Caption("TESSELLATION  |  THE LESSON SCENE",
                "Edge mode, 40-pixel edges: the big quad is cut finely, the small sphere triangles stay almost whole");
            Footer("AdvancedRendering02Scene: switch Uniform / Edge, the factor and the partitioning in the Inspector.");
        }

        // ---- Lesson 03 ----------------------------------------------------------------

        private static Material DisplacementMaterial(float strength, bool normalMap, Texture2D heights, Texture2D normals)
        {
            var m = AR03.AdvancedRendering03Scene.NewMaterial(Shader.Find(AR03.AdvancedRendering03Scene.ShaderName), "Displacement",
                new Color(0.78f, 0.66f, 0.5f));
            m.SetTexture(AR03.AdvancedRendering03Scene.ParallaxMapId, heights);
            m.SetFloat(AR03.AdvancedRendering03Scene.ParallaxStrengthId, strength);
            m.SetTextureScale(AR03.AdvancedRendering03Scene.MainTexId, new Vector2(2f, 2f));
            if (normalMap)
            {
                m.SetTexture(AR03.AdvancedRendering03Scene.NormalMapId, normals);
                // The 10 x 10 plane repeats the images twice, so one texel is 10 / (2 x 128) wide.
                m.SetFloat(AR03.AdvancedRendering03Scene.BumpScaleId, strength * AR03.AdvancedRendering03Scene.TextureSize * 2f / 10f);
            }
            AR03.AdvancedRendering03Scene.SetMode(m, AR03.TessellationMode.Uniform);
            m.SetFloat(AR03.AdvancedRendering03Scene.TessellationUniformId, 12f);
            return m;
        }

        private static (Texture2D heights, Texture2D normals) BumpTextures()
        {
            var heights = AR03.AdvancedRendering03Scene.CreateHeightTexture(AR03.AdvancedRendering03Scene.TextureSize,
                AR03.AdvancedRendering03Scene.BumpHeight, "Bump heights");
            return (heights, AR03.AdvancedRendering03Scene.CreateNormalMapFromHeights(heights, 1f, "Bump normals"));
        }

        private static void PlanePanels(string title, string detail, string footer, params (string title, string detail, Material material)[] panels)
        {
            BackdropCamera();
            AdvancedLight(new Vector3(35f, -40f, 0f), true);
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                AdvancedPrimitive(PrimitiveType.Plane, panels[i].material, offset, Vector3.one);
                // Low and close, so the bumps rise against the background at the far edge.
                AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 1.5f, -3.6f), new Vector3(0f, 0f, 0.8f), 50f);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption(title, detail);
            Footer(footer);
        }

        private static void DisplacementStrengthPanels()
        {
            var (heights, normals) = BumpTextures();
            PlanePanels("DISPLACEMENT  |  MOVING VERTICES ALONG THE NORMAL",
                "the same height map twice across a 10 x 10 plane (bumps up to 1, 0.5 elsewhere), uniform factor 12",
                "offset = (height - 0.5) x strength; the shadow pass moves its vertices the same way.",
                ("Strength 0", "the plane stays flat", DisplacementMaterial(0f, true, heights, normals)),
                ("Strength 0.3", "bumps rise 0.15", DisplacementMaterial(0.3f, true, heights, normals)),
                ("Strength 0.6", "bumps rise 0.3", DisplacementMaterial(0.6f, true, heights, normals)));
        }

        private static void DisplacementNormalPanels()
        {
            var (heights, normals) = BumpTextures();
            PlanePanels("NORMALS  |  MOVING VERTICES DOES NOT TURN THEM",
                "strength 0.6 in both: only the shadows show the bumps until a matching normal map is added",
                "The vertex normals still point straight up; the slopes come from the normal map.",
                ("Without normal map", "flat shading on every bump", DisplacementMaterial(0.6f, false, heights, normals)),
                ("With normal map", "slopes lit and darkened", DisplacementMaterial(0.6f, true, heights, normals)));
        }

        private static void CullingBiasPanels()
        {
            BackdropCamera();
            AdvancedLight(new Vector3(50f, -20f, 0f), false);
            var heights = new Texture2D(4, 4, TextureFormat.RGBA32, false, true) { name = "Height 1" };
            var pixels = new Color[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = Color.white;
            heights.SetPixels(pixels);
            heights.Apply(false);
            var panels = new (string title, string detail, float bias)[]
            {
                ("Bias 0.5 x strength", "everything that rises into view is kept", 0.5f),
                ("Bias 0", "rows lifted into view were thrown away", 0f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var offset = new Vector3(i * 100f, 0f, 0f);
                var m = AR03.AdvancedRendering03Scene.NewMaterial(Shader.Find(AR03.AdvancedRendering03Scene.ShaderName), "Lifted",
                    new Color(0.86f, 0.8f, 0.7f));
                m.SetTexture(AR03.AdvancedRendering03Scene.ParallaxMapId, heights);
                m.SetFloat(AR03.AdvancedRendering03Scene.ParallaxStrengthId, 1f);
                m.SetFloat(AR03.AdvancedRendering03Scene.TessellationCullingBiasId, panels[i].bias);
                m.SetFloat(AR03.AdvancedRendering03Scene.TessellationUniformId, 4f);
                AdvancedPrimitive(PrimitiveType.Plane, m, offset, Vector3.one);
                var camera = AdvancedPanelCamera(i, panels.Length, offset, new Vector3(0f, 1.5f, -5f), new Vector3(0f, 1.5f, 0f), 60f);
                camera.backgroundColor = new Color32(70, 24, 30, 255);
                PanelLabels(i, panels.Length, panels[i].title, panels[i].detail);
            }
            Caption("CULLING  |  TRIANGLES OUTSIDE THE VIEW GET FACTOR 0",
                "the whole plane is lifted by 0.5; the camera looks straight ahead from 1.5 above the near edge");
            Footer("The test uses the triangle before it moves, so it must leave room for the largest offset (red = nothing drawn).");
        }

        // A bright plane sits behind the captions in the lesson scene, so dark strips keep the white text readable.
        private static void CaptionStrips()
        {
            var canvas = new GameObject("Caption strips", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = -10;
            Strip(canvas.transform, true, 124f);
            Strip(canvas.transform, false, 64f);
        }

        private static void Strip(Transform parent, bool top, float height)
        {
            var item = new GameObject(top ? "Top strip" : "Bottom strip", typeof(RectTransform), typeof(UnityEngine.UI.Image));
            item.transform.SetParent(parent, false);
            item.GetComponent<UnityEngine.UI.Image>().color = new Color(0.1f, 0.14f, 0.2f, 0.72f);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0f, top ? 1f : 0f);
            rect.anchorMax = new Vector2(1f, top ? 1f : 0f);
            rect.pivot = new Vector2(0.5f, top ? 1f : 0f);
            rect.anchoredPosition = Vector2.zero;
            rect.sizeDelta = new Vector2(0f, height);
        }

        private static void DisplacementGameplay()
        {
            var root = new GameObject("Advanced Rendering 03");
            root.SetActive(false);
            root.AddComponent<AR03.AdvancedRendering03Scene>();
            root.SetActive(true);
            CaptionStrips();
            Caption("SURFACE DISPLACEMENT  |  THE LESSON SCENE",
                "an 8 x 8 plane, strength 0.4, Edge mode with 12-pixel edges, culling on");
            Footer("AdvancedRendering03Scene: change the strength, the edge length and culling in the Inspector while playing.");
        }
    }
}
