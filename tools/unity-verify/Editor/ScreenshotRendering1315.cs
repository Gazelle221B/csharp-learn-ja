using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using R13 = CSharpLearn.Rendering.DeferredShading;
using R14 = CSharpLearn.Rendering.Fog;
using R15 = CSharpLearn.Rendering.DeferredLights;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 13 (deferred shading), 14 (fog) and 15 (deferred lights).
    internal static partial class ScreenshotRendering
    {
        // ---- A temporary Deferred renderer ------------------------------------------------
        // The verification pipeline only has Forward renderers. These shots add a copy of the default renderer that
        // uses the Deferred rendering path (with the lesson 13 and 15 renderer features) as one more renderer in the
        // pipeline asset, give it to the cameras that need it, and remove and destroy it again when the shot is done.

        private static UniversalRendererData deferredRendererData;
        private static readonly List<ScriptableRendererFeature> deferredFeatures = new List<ScriptableRendererFeature>();
        private static int deferredRendererIndex = -1;

        private static Screenshot DeferredShot(string name, Action build) =>
            new Screenshot("rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 6, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    AddDeferredRenderer();
                    build();
                }, restoreWindow: RemoveDeferredRenderer);

        // The renderer list is a private field of the pipeline asset. A renderer that is never saved cannot go through
        // SerializedObject (the reference is dropped), so the list is swapped directly and swapped back afterwards.
        private static readonly FieldInfo RendererDataListField =
            typeof(UniversalRenderPipelineAsset).GetField("m_RendererDataList", BindingFlags.NonPublic | BindingFlags.Instance);
        private static ScriptableRendererData[] savedRendererDataList;

        private static void AddDeferredRenderer()
        {
            if (deferredRendererData != null || !(QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)) return;
            var list = (ScriptableRendererData[])RendererDataListField.GetValue(pipeline);
            int defaultIndex;
            using (var serialized = new SerializedObject(pipeline)) defaultIndex = serialized.FindProperty("m_DefaultRendererIndex").intValue;
            var forward = (UniversalRendererData)list[defaultIndex];

            deferredRendererData = Object.Instantiate(forward);
            deferredRendererData.name = "Deferred (screenshot)";
            deferredRendererData.hideFlags = HideFlags.DontSave;
            deferredRendererData.renderingMode = RenderingMode.Deferred;
            deferredRendererData.rendererFeatures.Clear();
            AddDeferredFeature<R13.GBufferViewFeature>();
            AddDeferredFeature<R15.MyDeferredLightsFeature>();
            deferredRendererData.SetDirty();

            savedRendererDataList = list;
            var extended = new ScriptableRendererData[list.Length + 1];
            Array.Copy(list, extended, list.Length);
            extended[list.Length] = deferredRendererData;
            RendererDataListField.SetValue(pipeline, extended);
            deferredRendererIndex = list.Length;
        }

        private static void AddDeferredFeature<T>() where T : ScriptableRendererFeature
        {
            var feature = ScriptableObject.CreateInstance<T>();
            feature.name = typeof(T).Name + " (screenshot)";
            feature.hideFlags = HideFlags.DontSave;
            deferredFeatures.Add(feature);
            deferredRendererData.rendererFeatures.Add(feature);
        }

        private static void RemoveDeferredRenderer()
        {
            RestorePipeline();
            if (savedRendererDataList != null && QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)
            {
                RendererDataListField.SetValue(pipeline, savedRendererDataList);
                // The renderer built for the extra entry is thrown away; the others are rebuilt from the original list.
                typeof(UniversalRenderPipelineAsset).GetMethod("DestroyRenderers", BindingFlags.NonPublic | BindingFlags.Instance)
                    ?.Invoke(pipeline, null);
            }
            savedRendererDataList = null;
            deferredRendererIndex = -1;
            foreach (var feature in deferredFeatures)
            {
                if (feature != null) Object.DestroyImmediate(feature);
            }
            deferredFeatures.Clear();
            if (deferredRendererData != null) Object.DestroyImmediate(deferredRendererData);
            deferredRendererData = null;
        }

        private static void UseDeferred(Camera camera)
        {
            if (deferredRendererIndex >= 0) camera.GetUniversalAdditionalCameraData().SetRenderer(deferredRendererIndex);
        }

        private static Camera PerspectiveCamera(Vector3 eye, Vector3 target, float fieldOfView)
        {
            var camera = SetupCamera(eye, target, 1f);
            camera.orthographic = false;
            camera.fieldOfView = fieldOfView;
            camera.nearClipPlane = 0.3f;
            camera.farClipPlane = 60f;
            return camera;
        }

        // ---- Lesson 13 ----------------------------------------------------------------

        private static R13.Rendering13Scene DeferredHelper()
        {
            var host = new GameObject("Deferred shading helper");
            host.SetActive(false);
            return host.AddComponent<R13.Rendering13Scene>();
        }

        private static Material DeferredFloor(R13.Rendering13Scene helper, float tiles)
        {
            var floor = helper.CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture("_MainTex", R13.Rendering13Scene.CreateChecker(R13.Rendering13Scene.TextureSize));
            floor.SetTextureScale("_MainTex", new Vector2(tiles, tiles));
            return floor;
        }

        private static void GBufferChannels()
        {
            var cam = SetupCamera(new Vector3(0f, 3.4f, -6f), new Vector3(0f, 0.5f, 0.1f), 1.75f);
            MainLight(new Vector3(45f, -30f, 0f));
            RenderSettings.ambientLight = new Color(0.32f, 0.34f, 0.4f);
            var helper = DeferredHelper();
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture =
                R13.Rendering13Scene.CreateSkyCubemap(64, helper.skyTop, helper.skyHorizon, helper.groundColor);
            Shape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), 6f, DeferredFloor(helper, 4f));
            Shape(PrimitiveType.Sphere, new Vector3(-1.6f, 0.55f, 0f), Vector3.zero, 1.1f, helper.CreateMaterial(new Color(0.9f, 0.35f, 0.3f), 0f, 0.6f));
            Shape(PrimitiveType.Cube, new Vector3(0f, 0.45f, 0.4f), new Vector3(0f, 35f, 0f), 0.9f, helper.CreateMaterial(new Color(0.95f, 0.78f, 0.35f), 1f, 0.75f));
            Shape(PrimitiveType.Sphere, new Vector3(1.6f, 0.55f, 0f), Vector3.zero, 1.1f, helper.CreateMaterial(new Color(0.45f, 0.62f, 0.95f), 1f, 0.9f));
            Shape(PrimitiveType.Sphere, new Vector3(-0.75f, 0.3f, -1f), Vector3.zero, 0.6f, helper.CreateMaterial(new Color(0.4f, 0.8f, 0.45f), 0f, 0.15f));
            var glow = helper.CreateMaterial(new Color(0.2f, 0.2f, 0.2f), 0f, 0.3f);
            glow.SetColor("_EmissionColor", new Color(1f, 0.55f, 0.2f));
            Shape(PrimitiveType.Cube, new Vector3(0.85f, 0.25f, -1.05f), new Vector3(0f, 20f, 0f), 0.5f, glow);
            var point = new GameObject("Point light", typeof(Light)).GetComponent<Light>();
            point.type = LightType.Point;
            point.transform.position = new Vector3(0.2f, 1.1f, -1.3f);
            point.color = new Color(1f, 0.7f, 0.45f);
            point.range = 3f;
            point.intensity = 1.5f;

            var panels = new (string title, R13.GBufferChannel channel)[]
            {
                ("GBuffer0 RGB  surface color", R13.GBufferChannel.Albedo),
                ("GBuffer1 R  reflectivity", R13.GBufferChannel.Reflectivity),
                ("GBuffer2 RGB  normal", R13.GBufferChannel.Normal),
                ("GBuffer2 A  smoothness", R13.GBufferChannel.Smoothness),
                ("GBuffer3  ambient + sky + emission", R13.GBufferChannel.Indirect),
                ("Finished image", R13.GBufferChannel.Off),
            };
            UseDeferred(cam);
            for (int i = 0; i < panels.Length; i++)
            {
                int column = i % 3, row = i / 3;
                float y = row == 0 ? 0.47f : 0.08f;
                var panel = PanelCamera(cam, new Rect(column / 3f + 0.004f, y, 1f / 3f - 0.008f, 0.33f));
                panel.gameObject.AddComponent<R13.GBufferView>().channel = panels[i].channel;
                ScreenLabel(new Vector2((column + 0.5f) / 3f, y + 0.355f), panels[i].title, 15);
            }
            cam.enabled = false;

            Caption("THE G-BUFFER  |  WHAT THE GBUFFER PASS WRITES",
                "PackGBuffersBRDFData fills GBuffer0, 1, 2 and the color target (GBuffer3) in one pass");
            Footer("Each panel shows one picture of the same frame. The light pass reads them all for every pixel.");
        }

        private static void ForwardVersusDeferred()
        {
            var cam = SetupCamera(new Vector3(0f, 7f, -4.2f), new Vector3(0f, 0f, 0.1f), 2.55f);
            MainLight(new Vector3(60f, -20f, 0f));
            GameObject.Find("Screenshot Light").GetComponent<Light>().intensity = 0.12f;
            RenderSettings.ambientLight = new Color(0.07f, 0.075f, 0.09f);
            var helper = DeferredHelper();
            var floor = Shape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), 1f, helper.CreateMaterial(new Color(0.85f, 0.85f, 0.88f), 0f, 0.1f));
            floor.transform.localScale = new Vector3(5.2f, 4f, 1f);
            const int columns = 4, rows = 3;
            for (int i = 0; i < columns * rows; i++)
            {
                var position = new Vector3((i % columns - 1.5f) * 1.25f, 0.35f, (i / columns - 1f) * 1.25f);
                var color = Color.HSVToRGB((float)i / (columns * rows), 0.6f, 1f);
                var light = new GameObject("Point light " + i, typeof(Light)).GetComponent<Light>();
                light.type = LightType.Point;
                light.transform.position = position;
                light.color = color;
                light.range = 0.9f;
                light.intensity = 2.5f;
                Dot(new Vector3(position.x, 0.02f, position.z), 0.05f, color);
            }

            var panels = new (string title, string detail, bool deferred)[]
            {
                ("Forward", "one floor object: at most 4 extra lights (Per Object Limit 4)", false),
                ("Deferred", "every light is added pixel by pixel", true),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var panel = PanelCamera(cam, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.66f));
                if (panels[i].deferred) UseDeferred(panel);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.8f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 14);
            }
            cam.enabled = false;
            NoAnnotationShadows();

            Caption("FORWARD VS DEFERRED  |  12 POINT LIGHTS ON ONE FLOOR",
                "Forward: each object picks its lights first    Deferred: lights are drawn on the finished G-buffer");
            Footer("The dots mark the 12 lights. Forward lights the floor with only some of them; Deferred lights it with all of them.");
        }

        private static void DeferredShadingGameplay()
        {
            var scene = R13.Rendering13Scene.Create(R13.ReflectionMode.URP);
            UseDeferred(scene.ViewCamera);
            Caption("RENDERING 13  |  DEFERRED SHADING",
                "Nine objects, a glass sphere and 8 of 16 moving point lights, drawn with the Deferred rendering path");
            Footer("The finished Rendering13Scene. Try Point Light Count, G Buffer Channel and Glass Alpha.");
        }

        // ---- Lesson 14 ----------------------------------------------------------------

        private static void FogModes()
        {
            var scene = R14.Rendering14Scene.Create(R14.ReflectionMode.URP);
            Camera template = scene.ViewCamera;
            var panels = new (string title, string detail, FogMode mode, float density)[]
            {
                ("Linear", "start 1, end 16", FogMode.Linear, 0f),
                ("Exponential", "density 0.12", FogMode.Exponential, 0.12f),
                ("Exponential Squared", "density 0.08", FogMode.ExponentialSquared, 0.08f),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(template, new Rect(i / 3f + 0.004f, 0.1f, 1f / 3f - 0.008f, 0.64f));
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.78f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 15);
            }
            template.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0) return;
                RenderSettings.fogMode = panels[index].mode;
                RenderSettings.fogDensity = panels[index].density;
                RenderSettings.fogStartDistance = 1f;
                RenderSettings.fogEndDistance = 16f;
            });

            Caption("FOG MODES  |  HOW FAST THE FOG COLOR TAKES OVER",
                "Linear (end - z) / (end - start)    Exponential e^(-0.83 density z)    Exponential Squared e^(-(density z)^2)");
            Footer("The same corridor, three fog formulas from Lighting > Environment > Fog. The background is the fog color.");
        }

        private static void DistanceVersusDepth()
        {
            var cam = PerspectiveCamera(new Vector3(0f, 1f, 0f), new Vector3(0f, 1f, 6f), 80f);
            MainLight(new Vector3(40f, 30f, 0f));
            var fogColor = new Color(0.62f, 0.68f, 0.76f);
            cam.backgroundColor = fogColor;
            RenderSettings.ambientLight = new Color(0.32f, 0.34f, 0.4f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.16f;
            RenderSettings.fogColor = fogColor;
            var host = new GameObject("Fog helper");
            host.SetActive(false);
            var helper = host.AddComponent<R14.Rendering14Scene>();
            var materials = new List<Material>();
            var floor = helper.CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture("_MainTex", R14.Rendering14Scene.CreateChecker(R14.Rendering14Scene.TextureSize));
            floor.SetTextureScale("_MainTex", new Vector2(10f, 6f));
            materials.Add(floor);
            var plane = Shape(PrimitiveType.Quad, new Vector3(0f, 0f, 5f), new Vector3(90f, 0f, 0f), 1f, floor);
            plane.transform.localScale = new Vector3(20f, 12f, 1f);
            for (int i = 0; i < 9; i++)
            {
                var pillar = helper.CreateMaterial(Color.HSVToRGB(i / 9f, 0.55f, 0.95f), 0f, 0.4f);
                materials.Add(pillar);
                var shape = Shape(PrimitiveType.Cube, new Vector3((i - 4) * 1.15f, 1f, 6f), Vector3.zero, 1f, pillar);
                shape.transform.localScale = new Vector3(0.6f, 2f, 0.6f);
            }

            var panels = new (string title, string detail, bool distance)[]
            {
                ("Depth (default)", "every pillar is 6 deep: the same fog", false),
                ("Distance  _FOG_DISTANCE", "the edge pillars are farther: more fog", true),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.64f));
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 15);
            }
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0) return;
                foreach (var material in materials)
                {
                    if (material != null) R14.Rendering14Scene.SetFogByDistance(material, panels[index].distance);
                }
            });

            Caption("DISTANCE VS DEPTH  |  A ROW OF PILLARS, ALL 6 UNITS DEEP",
                "depth: -TransformWorldToView(positionWS).z    distance: distance(positionWS, GetCameraPositionWS())");
            Footer("A wide 80 degree view, Exponential Squared fog 0.16. With depth, turning the camera changes the fog on the edges.");
        }

        private static void DeferredFog()
        {
            var scene = R14.Rendering14Scene.Create(R14.ReflectionMode.URP);
            Camera template = scene.ViewCamera;
            var panels = new (string title, string detail, bool deferred, bool orthographic)[]
            {
                ("Forward", "MixFog in my shader", false, false),
                ("Deferred", "URP's fog pass, from depth", true, false),
                ("Deferred, orthographic", "URP skips the fog pass", true, true),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var panel = PanelCamera(template, new Rect(i / 3f + 0.004f, 0.1f, 1f / 3f - 0.008f, 0.64f));
                if (panels[i].deferred) UseDeferred(panel);
                if (panels[i].orthographic)
                {
                    panel.orthographic = true;
                    panel.orthographicSize = 3.2f;
                }
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.78f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 15);
            }
            template.enabled = false;

            Caption("FOG IN THE DEFERRED PATH  |  THE G-BUFFER HAS NO FOG",
                "Opaque objects get fog from URP's Fog pass after the lights. The glass sphere is still Forward.");
            Footer("Exponential Squared 0.05. Forward and Deferred match; an orthographic camera gets no deferred fog.");
        }

        private static void FogGameplay()
        {
            R14.Rendering14Scene.Create(R14.ReflectionMode.URP);
            Caption("RENDERING 14  |  FOG",
                "Spheres and boxes along a corridor, Exponential Squared fog 0.05, and a glass sphere");
            Footer("The finished Rendering14Scene. Try Fog Mode, Fog Density, Fog Start / End and Fog By Distance.");
        }

        // ---- Lesson 15 ----------------------------------------------------------------

        private static void UrpVersusMine()
        {
            var scene = R15.Rendering15Scene.Create(R15.ReflectionMode.URP);
            Camera template = scene.ViewCamera;
            UseDeferred(template);
            var panels = new (string title, string detail, R15.DeferredLightsMode mode)[]
            {
                ("URP light pass", "DeferredLights.cs + StencilDeferred", R15.DeferredLightsMode.URP),
                ("My light pass", "GBuffer3 copy + my main light", R15.DeferredLightsMode.Mine),
                ("My light pass, no shadows", "MainLightShadow skipped", R15.DeferredLightsMode.MineNoShadows),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var panel = PanelCamera(template, new Rect(i / 3f + 0.004f, 0.1f, 1f / 3f - 0.008f, 0.64f));
                panel.GetComponent<R15.DeferredLightsView>().mode = panels[i].mode;
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.78f), panels[i].title, 16);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 14);
            }
            template.enabled = false;

            Caption("MY OWN DEFERRED LIGHT  |  AfterRenderingDeferredLights",
                "UnpackGBuffers -> GBufferDataToBRDFData -> LightingPhysicallyBased + MainLightShadow");
            Footer("The left two panels match. Without MainLightShadow every pixel gets the full main light.");
        }

        private static void WorldPositionView()
        {
            var scene = R15.Rendering15Scene.Create(R15.ReflectionMode.URP);
            Camera template = scene.ViewCamera;
            UseDeferred(template);
            var panels = new (string title, string detail, R15.DeferredLightsMode mode)[]
            {
                ("Finished image", "my light pass", R15.DeferredLightsMode.Mine),
                ("World position", "color = position / 8 + 0.5", R15.DeferredLightsMode.WorldPosition),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var panel = PanelCamera(template, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.64f));
                panel.GetComponent<R15.DeferredLightsView>().mode = panels[i].mode;
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 15);
            }
            template.enabled = false;

            Caption("POSITION FROM DEPTH  |  ComputeWorldSpacePosition(uv, depth, UNITY_MATRIX_I_VP)",
                "Red grows to the right (+X), green grows upward (+Y), blue grows away from the camera (+Z)");
            Footer("The light pass only has the screen position and the depth of a pixel. From them it rebuilds where the surface is.");
        }

        private static void DeferredLightsGameplay()
        {
            var scene = R15.Rendering15Scene.Create(R15.ReflectionMode.URP);
            UseDeferred(scene.ViewCamera);
            Caption("RENDERING 15  |  DEFERRED LIGHTS",
                "Seven objects and a glass sphere; the main light and its shadows come from my own light pass");
            Footer("The finished Rendering15Scene. Try Lights Mode, Light Intensity, Rotate Light and Glass Alpha.");
        }
    }
}
