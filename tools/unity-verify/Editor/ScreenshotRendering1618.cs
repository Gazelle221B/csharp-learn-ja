using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using R16 = CSharpLearn.Rendering.StaticLighting;
using R17 = CSharpLearn.Rendering.MixedLighting;
using R18 = CSharpLearn.Rendering.RealtimeGI;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 16 (static lighting), 17 (mixed lighting) and 18 (realtime GI, probe volumes, LOD groups).
    // These lessons need baked lighting. Setup.Configure already built and baked the scenes into
    // RenderingBakedScenes.Folder, so each shot opens one of them before play mode and only adds cameras and labels.
    internal static partial class ScreenshotRendering
    {
        private static float savedLodBias = -1f;

        private static Screenshot BakedShot(string name, string scenePath, Action build) =>
            new Screenshot("rendering/" + name, "GameView", 1040, 840, () => EditorSceneManager.OpenScene(scenePath),
                play: true, playFrames: 8, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                }, restoreWindow: RestoreBakedShot);

        private static void RestoreBakedShot()
        {
            RestorePipeline();
            if (savedLodBias >= 0f) QualitySettings.lodBias = savedLodBias;
            savedLodBias = -1f;
        }

        private static Camera SceneCamera()
        {
            // Panels leave parts of the screen uncovered; this camera draws nothing and only clears the whole screen first.
            var backdrop = new GameObject("Backdrop camera", typeof(Camera)).GetComponent<Camera>();
            backdrop.depth = -100f;
            backdrop.cullingMask = 0;
            backdrop.clearFlags = CameraClearFlags.SolidColor;
            backdrop.backgroundColor = new Color32(26, 36, 51, 255);
            var camera = Camera.main;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color32(26, 36, 51, 255);
            return camera;
        }

        private static void Label(Camera camera, Vector3 point, string value) =>
            ScreenLabel(PanelViewport(camera, point), value, 15);

        // ---- Lesson 16 ----------------------------------------------------------------

        private static void LightmapImage()
        {
            var scene = Object.FindFirstObjectByType<R16.Rendering16Scene>();
            scene.lightEnabled = false;
            scene.ApplySettings();
            var view = SceneCamera();
            view.rect = new Rect(0.005f, 0.1f, 0.49f, 0.64f);

            // The lightmap itself, shown flat on a quad far away from the scene with an unlit material.
            var lightmap = LightmapSettings.lightmaps[0].lightmapColor;
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetTexture("_BaseMap", lightmap);
            var quad = GameObject.CreatePrimitive(PrimitiveType.Quad);
            Object.Destroy(quad.GetComponent<Collider>());
            quad.transform.position = new Vector3(100f, 0f, 0f);
            quad.GetComponent<Renderer>().sharedMaterial = material;
            var flat = new GameObject("Lightmap camera", typeof(Camera)).GetComponent<Camera>();
            flat.transform.position = new Vector3(100f, 0f, -2f);
            flat.orthographic = true;
            flat.orthographicSize = 0.52f;
            flat.clearFlags = CameraClearFlags.SolidColor;
            flat.backgroundColor = new Color32(26, 36, 51, 255);
            flat.rect = new Rect(0.505f, 0.1f, 0.49f, 0.64f);

            ScreenLabel(new Vector2(0.25f, 0.79f), "Scene, Directional Light turned OFF", 17);
            ScreenLabel(new Vector2(0.75f, 0.79f), $"Lightmap  {lightmap.width} x {lightmap.height}", 17);
            ScreenLabel(new Vector2(0.25f, 0.14f), "the floor still has light and shadow", 15);
            ScreenLabel(new Vector2(0.75f, 0.14f), "the same light, unfolded onto one image", 15);
            Caption("STATIC LIGHTING  |  THE LIGHT IS BAKED INTO AN IMAGE",
                "Light Mode Baked: Unity computes the light once and stores it in a lightmap");
            Footer("The light is off, yet nothing changed. The shader reads the lightmap with SampleLightmap.");
        }

        private static void BakedBounces()
        {
            var scene = Object.FindFirstObjectByType<R16.Rendering16Scene>();
            scene.sphereInShadow = false;
            scene.ApplySettings();
            var view = SceneCamera();
            Label(view, R16.Rendering16Scene.WallPosition + new Vector3(0f, 1.6f, 0f), "red wall");
            Label(view, new Vector3(3.2f, 0f, 1.4f), "red light bounces onto the floor");
            Label(view, R16.Rendering16Scene.EmitterPosition + new Vector3(1.6f, 0f, 0.9f), "green emission lights the floor");
            Label(view, R16.Rendering16Scene.LitProbePosition + new Vector3(0f, 0f, -1.1f), "moving sphere: light probes");
            Caption("RENDERING 16  |  STATIC LIGHTING",
                "Baked direct light, 2 bounces of indirect light, emission and light probes");
            Footer("The finished Rendering16Scene. The Meta pass tells the baker the surface and emission colors.");
        }

        private static void ProbeLighting()
        {
            var scene = Object.FindFirstObjectByType<R16.Rendering16Scene>();
            var view = SceneCamera();
            var eye = new Vector3(-1f, 3f, 4.4f);
            view.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(new Vector3(-1f, 0.3f, 1.1f) - eye));
            var panels = new (string title, bool shadow)[] { ("Sphere in the box shadow", true), ("Sphere in the light", false) };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(view, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.64f));
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
            }
            view.enabled = false;
            foreach (var probe in R16.Rendering16Scene.ProbePositions()) Dot(probe, 0.045f, new Color(1f, 0.85f, 0.3f));
            NoAnnotationShadows();
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0) return;
                scene.sphereInShadow = panels[index].shadow;
                scene.ApplySettings();
            });
            ScreenLabel(new Vector2(0.5f, 0.14f), "yellow dots: light probe positions", 15);
            Caption("LIGHT PROBES  |  BAKED LIGHT FOR OBJECTS THAT MOVE",
                "A moving object has no lightmap. It blends the light stored at the nearby probes (SampleSH)");
            Footer("The same sphere and material. Only its position changed, and so did the probe light it receives.");
        }

        private static void DirectionalLightmaps()
        {
            var scene = Object.FindFirstObjectByType<R16.Rendering16Scene>();
            var view = SceneCamera();
            Vector3 tile = R16.Rendering16Scene.TilePosition;
            view.transform.SetPositionAndRotation(tile + new Vector3(0f, 2.4f, -1.6f),
                Quaternion.LookRotation(new Vector3(0f, -2.4f, 1.6f)));
            view.fieldOfView = 45f;
            var panels = new (string title, string detail, bool directional)[]
            {
                ("Directional", "lightmap + direction image", true),
                ("Non-Directional", "lightmap only", false),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(view, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.64f));
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 15);
            }
            view.enabled = false;
            var corners = new[] { new Vector3(-1f, 0f, -1f), new Vector3(1f, 0f, -1f), new Vector3(1f, 0f, 1f), new Vector3(-1f, 0f, 1f) };
            for (int i = 0; i < 4; i++)
                Line(tile + corners[i] + Vector3.up * 0.03f, tile + corners[(i + 1) % 4] + Vector3.up * 0.03f, new Color(1f, 0.85f, 0.3f), 0.03f);
            NoAnnotationShadows();
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0) return;
                scene.directionalLightmaps = panels[index].directional;
                scene.ApplySettings();
            });
            Caption("DIRECTIONAL LIGHTMAPS  |  A BUMPY TILE UNDER BAKED LIGHT",
                "Directional Mode: a second image keeps the direction most light came from");
            Footer("Yellow lines: the bumpy tile. With the direction the normal map still shades it; without it the bumps disappear.");
        }

        // ---- Lesson 17 ----------------------------------------------------------------

        private static void MixedShot(string title, string detail, string footer, bool sphereLabel)
        {
            var view = SceneCamera();
            Label(view, R17.Rendering17Scene.NearPillarPosition + new Vector3(0f, 1.7f, 0f), "near pillar  z = 0");
            Label(view, R17.Rendering17Scene.FarPillarPosition + new Vector3(0f, 1.7f, 0f), "far pillar  z = 16");
            Label(view, new Vector3(2.6f, 0f, 12f), "Shadow Distance 12");
            Line(new Vector3(-4f, 0.02f, 12f), new Vector3(4f, 0.02f, 12f), new Color(1f, 0.85f, 0.3f), 0.06f);
            if (sphereLabel) Label(view, R17.Rendering17Scene.SpherePosition + new Vector3(0.8f, 1f, 0f), "moving sphere");
            NoAnnotationShadows();
            Caption(title, detail);
            Footer(footer);
        }

        private static void BakedIndirect() => MixedShot(
            "MIXED LIGHTING  |  BAKED INDIRECT",
            "Direct light and shadows are realtime; only the bounced light is baked",
            "Past the Shadow Distance there is no shadow map, so the far pillar's shadow is gone.", false);

        private static void Shadowmask() => MixedShot(
            "MIXED LIGHTING  |  SHADOWMASK",
            "The baker also stores which places the light cannot reach (a shadowmask)",
            "Past the Shadow Distance the far pillar's shadow comes from the shadowmask.", false);

        private static void Subtractive() => MixedShot(
            "MIXED LIGHTING  |  SUBTRACTIVE",
            "Everything static is fully baked; a moving object's shadow darkens the lightmap",
            "Under the sphere the main light is taken out of the lightmap, down to the Realtime Shadow Color (0.6, 0.3, 0.3).", true);

        // ---- Lesson 18 ----------------------------------------------------------------

        private static void ShowRealtimeGI(float intensity)
        {
            var scene = Object.FindFirstObjectByType<R18.Rendering18Scene>();
            DynamicGI.synchronousMode = true;
            scene.lightIntensity = intensity;
            scene.ApplySettings();
            var view = SceneCamera();
            view.rect = new Rect(0f, 0.07f, 1f, 0.8f);
            Label(view, R18.Rendering18Scene.WallPosition + new Vector3(2.6f, 0.4f, -0.2f), "white wall");
            Label(view, R18.Rendering18Scene.BoxPosition + new Vector3(0f, 1.5f, 0f), "box");
            Label(view, R18.Rendering18Scene.EmitterPosition + new Vector3(0f, 0.9f, -0.6f), "emission (Realtime)");
            Label(view, R18.Rendering18Scene.BarPosition + new Vector3(-1.5f, 0.55f, -0.5f), "moving bar: one probe sample");
            Label(view, R18.Rendering18Scene.LodPosition + new Vector3(0f, 1.1f, 0f), "LOD Group");
        }

        private static void RealtimeGIOn()
        {
            ShowRealtimeGI(1f);
            Caption("RENDERING 18  |  REALTIME GLOBAL ILLUMINATION",
                "Bounced light is computed while the game runs, so it follows the light (Enlighten)");
            Footer("Directional Light intensity 1. The wall's bounce brightens the box shadow; the emitter tints the floor green.");
        }

        private static void RealtimeGIOff()
        {
            ShowRealtimeGI(0f);
            Caption("REALTIME GI  |  THE SAME SCENE WITH THE LIGHT AT 0",
                "Not baked: when the light goes out, its bounced light goes out with it");
            Footer("Only the emitter's green light is left. Compare lesson 16, where the baked light stayed after turning the light off.");
        }

        private static void LodCrossFade()
        {
            var scene = Object.FindFirstObjectByType<R18.Rendering18Scene>();
            savedLodBias = QualitySettings.lodBias;
            QualitySettings.lodBias = 1f;
            var template = SceneCamera();
            LODGroup group = scene.LodGroup;
            float size = group.size * group.transform.lossyScale.x;
            Vector3 center = group.transform.TransformPoint(group.localReferencePoint);
            var panels = new (string title, string detail, float height)[]
            {
                ("Near", "90% of the screen: LOD 0 sphere", 0.9f),
                ("Cross-fading", "60%: dithered mix of both", 0.6f),
                ("Far", "30%: LOD 1 cube", 0.3f),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var panel = PanelCamera(template, new Rect(i / 3f + 0.004f, 0.1f, 1f / 3f - 0.008f, 0.64f));
                float distance = size / (2f * Mathf.Tan(panel.fieldOfView * 0.5f * Mathf.Deg2Rad) * panels[i].height);
                // Seen a little from the left and above, so the emitter in front of the group stays out of the picture.
                var direction = new Vector3(-0.5f, 0.35f, -1f).normalized;
                panel.transform.SetPositionAndRotation(center + direction * distance, Quaternion.LookRotation(-direction));
                panel.nearClipPlane = 0.05f;
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.78f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 15);
            }
            template.enabled = false;
            Caption("LOD GROUPS  |  A SIMPLER SHAPE WHEN THE OBJECT LOOKS SMALL",
                "LOD 0 until 50% of the screen height, LOD 1 until 15%; Fade Mode Cross Fade, Fade Transition Width 0.4");
            Footer("During the switch both shapes are drawn and each skips the pixels the other one draws (clip).");
        }
    }
}
