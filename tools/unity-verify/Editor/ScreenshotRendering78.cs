using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using R07 = CSharpLearn.Rendering.Shadows;
using R08 = CSharpLearn.Rendering.Reflections;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 07 (shadows) and 08 (reflections).
    internal static partial class ScreenshotRendering
    {
        // ---- Pipeline switches ----------------------------------------------------------
        // The generated verification pipeline asset keeps additional-light shadows and probe blending off.
        // A few shots turn them on while they are captured and always restore the saved values afterwards.

        private static readonly Dictionary<string, bool> SavedPipelineFlags = new Dictionary<string, bool>();
        private static Action<ScriptableRenderContext, Camera> cameraHook;

        private static Screenshot PipelineShot(string name, Action build, params string[] flags) =>
            new Screenshot("rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 6, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    SetPipelineFlags(flags);
                    build();
                }, restoreWindow: RestorePipeline);

        private static void SetPipelineFlags(string[] flags)
        {
            if (flags.Length == 0 || !(QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)) return;
            using var serialized = new SerializedObject(pipeline);
            foreach (string flag in flags)
            {
                SerializedProperty property = serialized.FindProperty(flag);
                if (!SavedPipelineFlags.ContainsKey(flag)) SavedPipelineFlags[flag] = property.boolValue;
                property.boolValue = true;
            }
            serialized.ApplyModifiedPropertiesWithoutUndo();
        }

        private static void RestorePipeline()
        {
            if (cameraHook != null)
            {
                RenderPipelineManager.beginCameraRendering -= cameraHook;
                cameraHook = null;
            }
            if (SavedPipelineFlags.Count == 0 || !(QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)) return;
            using var serialized = new SerializedObject(pipeline);
            foreach (var pair in SavedPipelineFlags) serialized.FindProperty(pair.Key).boolValue = pair.Value;
            serialized.ApplyModifiedPropertiesWithoutUndo();
            SavedPipelineFlags.Clear();
        }

        // Runs an action right before each camera renders (URP reads light bias and probe data per camera).
        private static void BeforeEachCamera(Action<Camera> action)
        {
            cameraHook = (_, camera) => action(camera);
            RenderPipelineManager.beginCameraRendering += cameraHook;
        }

        private static Camera PanelCamera(Camera template, Rect rect)
        {
            var camera = Object.Instantiate(template.gameObject).GetComponent<Camera>();
            camera.tag = "Untagged";
            camera.rect = rect;
            return camera;
        }

        // Viewport position on the whole screen for a camera that only covers part of it.
        private static Vector2 PanelViewport(Camera camera, Vector3 point)
        {
            Vector2 local = camera.WorldToViewportPoint(point);
            return new Vector2(camera.rect.x + local.x * camera.rect.width, camera.rect.y + local.y * camera.rect.height);
        }

        // Guide lines and dots use the URP Unlit shader, which has a shadow caster pass; keep them out of the shadow maps.
        private static void NoAnnotationShadows()
        {
            foreach (var renderer in Object.FindObjectsByType<Renderer>(FindObjectsSortMode.None))
            {
                var material = renderer.sharedMaterial;
                if (renderer is LineRenderer || (material != null && material.shader.name == "Universal Render Pipeline/Unlit"))
                    renderer.shadowCastingMode = ShadowCastingMode.Off;
            }
        }

        // ---- Lesson 07 ----------------------------------------------------------------

        private static Material ShadowMaterial(Color tint)
        {
            var host = new GameObject("Shadows helper");
            host.SetActive(false);
            var helper = host.AddComponent<R07.Rendering07Scene>();
            helper.tint = tint;
            helper.bumpScale = 0f;
            var material = helper.CreateMaterial();
            material.SetFloat("_BumpScale", 0f);
            return material;
        }

        private static GameObject ScaledBox(Vector3 position, Vector3 euler, Vector3 scale, Material material)
        {
            var box = Shape(PrimitiveType.Cube, position, euler, 1f, material);
            box.transform.localScale = scale;
            return box;
        }

        private static void ShadowMapIdea()
        {
            var cam = SetupCamera(new Vector3(-6.5f, 5.2f, -7.5f), new Vector3(0.4f, 0.6f, 0.3f), 3.4f);
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            Vector3 euler = new Vector3(50f, 35f, 0f);
            MainLight(euler);
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.2f, 0.22f, 0.27f);
            var floorMaterial = ShadowMaterial(new Color(0.92f, 0.9f, 0.86f));
            var boxMaterial = ShadowMaterial(new Color(0.95f, 0.7f, 0.35f));
            var floor = Shape(PrimitiveType.Quad, new Vector3(0.6f, 0f, 0.8f), new Vector3(90f, 0f, 0f), 7.5f, floorMaterial);
            floor.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
            var box = ScaledBox(new Vector3(-0.6f, 1.6f, -0.4f), new Vector3(0f, 20f, 0f), new Vector3(1.1f, 1.1f, 1.1f), boxMaterial);

            // Rays from the light through the top corners of the box down to the floor.
            Vector3 toFloor = light.transform.forward;
            foreach (var corner in new[] { new Vector3(-1f, 1f, -1f), new Vector3(1f, 1f, 1f), new Vector3(1f, 1f, -1f) })
            {
                Vector3 top = box.transform.TransformPoint(Vector3.Scale(corner, new Vector3(0.5f, 0.5f, 0.5f)));
                Vector3 start = top - toFloor * 2.2f;
                float t = top.y / -toFloor.y;
                Line(start, top + toFloor * t, Accent, 0.025f);
            }
            Vector3 hit = box.transform.position + toFloor * (box.transform.position.y / -toFloor.y);
            ScreenLabel(Viewport(cam, box.transform.position + new Vector3(0f, 1.25f, 0f)), "nearest to the light: depth d1", 15);
            ScreenLabel(Viewport(cam, hit + new Vector3(0.2f, -0.45f, -0.4f)), "floor point: depth d2 > d1  ->  in shadow", 15);
            ScreenLabel(Viewport(cam, new Vector3(2.9f, 0f, -1.9f)), "nothing in front  ->  lit", 15);

            // A small view from the light: what the light sees is lit, what it cannot see is in shadow.
            var lightCamera = new GameObject("Light view", typeof(Camera)).GetComponent<Camera>();
            lightCamera.transform.SetPositionAndRotation(new Vector3(0.3f, 0.6f, 0.4f) - toFloor * 9f, light.transform.rotation);
            lightCamera.orthographic = true;
            lightCamera.orthographicSize = 3f;
            lightCamera.clearFlags = CameraClearFlags.SolidColor;
            lightCamera.backgroundColor = new Color32(26, 36, 51, 255);
            var target = new RenderTexture(256, 256, 24) { name = "Light view" };
            lightCamera.targetTexture = target;
            TextureInset(target, new Vector2(0.86f, 0.62f), 210f, "seen from the light");

            NoAnnotationShadows();

            Caption("SHADOW MAP  |  DEPTH SEEN FROM THE LIGHT",
                "1. render depth from the light    2. per pixel: TransformWorldToShadowCoord -> compare depths");
            Footer("The floor behind the box is farther from the light than the stored depth, so shadowAttenuation = 0.");
        }

        private static void BiasAndAcne()
        {
            var cam = SetupCamera(new Vector3(-1.8f, 6.5f, -6.5f), new Vector3(0f, 0.4f, 0.4f), 2.3f);
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(16f, 200f, 0f));
            light.intensity = 1.4f;
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.16f, 0.18f, 0.22f);
            var material = ShadowMaterial(new Color(0.9f, 0.88f, 0.84f));
            Shape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.5f), new Vector3(90f, 0f, 0f), 7f, material);
            ScaledBox(new Vector3(-0.2f, 0.45f, 0.3f), new Vector3(0f, 25f, 0f), new Vector3(0.9f, 0.9f, 0.9f), material);
            Shape(PrimitiveType.Sphere, new Vector3(0.9f, 0.4f, 1.3f), Vector3.zero, 0.8f, material);

            var panels = new (string title, string detail, float depth, float normal, bool cancel)[]
            {
                ("Depth 0, Normal 0", "URP offset canceled: acne", 0f, 0f, true),
                ("Depth 1, Normal 1", "URP default", 1f, 1f, false),
                ("Depth 10, Normal 10", "too much: shadows detach", 10f, 10f, false),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i / 3f, 0.1f, 1f / 3f, 0.72f));
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 15);
            }
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                if (light == null) return;
                int index = Array.IndexOf(cameras, camera);
                if (index < 0) return;
                R07.Rendering07Scene.ApplyBias(light, false, panels[index].depth, panels[index].normal);
                R07.Rendering07Scene.CancelHardwareOffset(material, panels[index].cancel);
            });

            NoAnnotationShadows();

            Caption("SHADOW ACNE AND BIAS  |  THE SAME SCENE, THREE BIAS SETTINGS",
                "ApplyShadowBias: move away from the light (Depth Bias) and inward along the normal (Normal Bias)");
            // URP also adds a fixed raster offset, SetGlobalDepthBias(1, 2.5); the left panel cancels it to show the acne.
            Footer("Units are shadow-map texels. Low light angles need the bias most; too much bias detaches the shadow.");
        }

        private static void SpotAndPointShadows()
        {
            var cam = SetupCamera(new Vector3(0f, 6f, -7f), new Vector3(0f, 0.3f, 0.6f), 3.3f);
            GameObject.Find("Screenshot Light").GetComponent<Light>().enabled = false;
            RenderSettings.ambientLight = new Color(0.12f, 0.13f, 0.17f);
            var material = ShadowMaterial(new Color(0.92f, 0.9f, 0.86f));
            var floor = Shape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.6f), new Vector3(90f, 0f, 0f), 9f, material);
            floor.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;

            // Left: a spotlight from the upper left. Right: a point light between four posts.
            var spot = new GameObject("Spot", typeof(Light)).GetComponent<Light>();
            spot.type = LightType.Spot;
            spot.transform.SetPositionAndRotation(new Vector3(-3.6f, 3f, -0.6f), Quaternion.Euler(55f, 60f, 0f));
            spot.spotAngle = 75f;
            spot.innerSpotAngle = 55f;
            spot.range = 9f;
            spot.intensity = 9f;
            spot.color = new Color(1f, 0.75f, 0.45f);
            spot.shadows = LightShadows.Hard;
            ScaledBox(new Vector3(-1.6f, 0.5f, 0.4f), new Vector3(0f, 20f, 0f), Vector3.one, material);
            Dot(spot.transform.position, 0.09f, Color.white);

            var point = new GameObject("Point", typeof(Light)).GetComponent<Light>();
            point.type = LightType.Point;
            point.transform.position = new Vector3(2.2f, 1.1f, 0.8f);
            point.range = 6f;
            point.intensity = 4f;
            point.color = new Color(0.55f, 0.8f, 1f);
            point.shadows = LightShadows.Hard;
            foreach (var offset in new[] { new Vector3(-1f, 0f, -1f), new Vector3(1f, 0f, -1f), new Vector3(-1f, 0f, 1f), new Vector3(1f, 0f, 1f) })
                ScaledBox(new Vector3(2.2f, 0.6f, 0.8f) + offset * 0.75f, Vector3.zero, new Vector3(0.25f, 1.2f, 0.25f), material);
            Dot(point.transform.position, 0.08f, Color.white);

            ScreenLabel(Viewport(cam, spot.transform.position + new Vector3(0.2f, 0.5f, 0f)), "Spotlight: 1 shadow map", 16);
            ScreenLabel(Viewport(cam, point.transform.position + new Vector3(0f, 1.6f, 0f)), "Point light: 6 maps (a cube)", 16);

            NoAnnotationShadows();

            Caption("SPOT AND POINT LIGHT SHADOWS  |  ONE ATLAS FOR ALL ADDITIONAL LIGHTS",
                "_ADDITIONAL_LIGHT_SHADOWS    caster pass: _LightPosition");
            Footer("Needs URP Asset > Lighting > Additional Lights > Cast Shadows. Shadows spread out from the light's position.");
        }

        private static void ShadowsGameplay()
        {
            R07.Rendering07Scene.Create();
            Caption("RENDERING 07  |  SHADOWS",
                "Directional light shadows + a spotlight shadow (orange) on a floor with three casters");
            Footer("The finished Rendering07Scene. Try the bias, the light angle, Cast Shadows and Receive Shadows.");
        }

        // ---- Lesson 08 ----------------------------------------------------------------

        private static Material ReflectionMaterial(R08.ReflectionMode mode, Color tint, float metallic, float smoothness)
        {
            var host = new GameObject("Reflections helper");
            host.SetActive(false);
            var helper = host.AddComponent<R08.Rendering08Scene>();
            helper.reflectionMode = mode;
            var material = helper.CreateMaterial(tint, metallic, smoothness);
            material.SetTexture("_MainTex", Texture2D.whiteTexture);
            return material;
        }

        private static float MipLevel(float smoothness)
        {
            float r = 1f - smoothness;
            return r * (1.7f - 0.7f * r) * 6f;
        }

        private static void EnvironmentMap()
        {
            var cam = SetupCamera(new Vector3(0f, 0.4f, -10f), new Vector3(0f, 0.1f, 0f), 3.3f);
            MainLight(new Vector3(35f, -30f, 0f));
            RenderSettings.ambientLight = new Color(0.12f, 0.13f, 0.16f);
            var host = new GameObject("Sky helper");
            host.SetActive(false);
            var helper = host.AddComponent<R08.Rendering08Scene>();
            Cubemap sky = R08.Rendering08Scene.CreateSkyCubemap(64, helper.skyTop, helper.skyHorizon, helper.groundColor);
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = sky;

            float[] smoothness = { 1f, 0.65f, 0.3f };
            for (int i = 0; i < smoothness.Length; i++)
            {
                var center = new Vector3((i - 1) * 2.75f, 0.1f, 0f);
                Shape(PrimitiveType.Sphere, center, Vector3.zero, 2.1f,
                    ReflectionMaterial(R08.ReflectionMode.URP, Color.white, 1f, smoothness[i]));
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.6f, 0f)), $"Smoothness {smoothness[i]:0.##}", 17);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -1.55f, 0f)), $"mip {MipLevel(smoothness[i]):0.0} of 6", 15);
            }

            Caption("ENVIRONMENT MAPPING  |  THE SKY CUBEMAP ON METAL SPHERES",
                "reflect(-viewDir, normal) -> unity_SpecCube0    mip = r * (1.7 - 0.7r) * 6, r = 1 - smoothness");
            Footer("Up reflects the blue sky, down reflects the brown ground. Rougher spheres read blurrier mip levels.");
        }

        // A small room (floor and three walls) with its own realtime probe, centered at x.
        private static ReflectionProbe ProbeRoom(float x, bool boxProjection, R08.ReflectionMode mode)
        {
            var floor = ReflectionMaterial(mode, new Color(0.85f, 0.85f, 0.88f), 1f, 1f);
            var left = ReflectionMaterial(mode, new Color(0.95f, 0.45f, 0.12f), 0f, 0.2f);
            var right = ReflectionMaterial(mode, new Color(0.1f, 0.65f, 0.6f), 0f, 0.2f);
            var back = ReflectionMaterial(mode, new Color(0.92f, 0.92f, 0.9f), 0f, 0.2f);
            var size = new Vector3(3.4f, 2.2f, 3.4f);
            Shape(PrimitiveType.Quad, new Vector3(x, 0f, 0f), new Vector3(90f, 0f, 0f), size.x, floor);
            var b = Shape(PrimitiveType.Quad, new Vector3(x, size.y * 0.5f, size.z * 0.5f), Vector3.zero, 1f, back);
            b.transform.localScale = new Vector3(size.x, size.y, 1f);
            var l = Shape(PrimitiveType.Quad, new Vector3(x - size.x * 0.5f, size.y * 0.5f, 0f), new Vector3(0f, -90f, 0f), 1f, left);
            l.transform.localScale = new Vector3(size.z, size.y, 1f);
            var r = Shape(PrimitiveType.Quad, new Vector3(x + size.x * 0.5f, size.y * 0.5f, 0f), new Vector3(0f, 90f, 0f), 1f, right);
            r.transform.localScale = new Vector3(size.z, size.y, 1f);

            var probe = new GameObject("Room probe", typeof(ReflectionProbe)).GetComponent<ReflectionProbe>();
            probe.transform.position = new Vector3(x, size.y * 0.5f, 0f);
            probe.size = size + Vector3.one * 0.02f;
            probe.mode = ReflectionProbeMode.Realtime;
            probe.refreshMode = ReflectionProbeRefreshMode.ViaScripting;
            probe.timeSlicingMode = ReflectionProbeTimeSlicingMode.NoTimeSlicing;
            probe.clearFlags = ReflectionProbeClearFlags.SolidColor;
            probe.backgroundColor = new Color(0.78f, 0.86f, 0.95f);
            probe.resolution = 128;
            probe.boxProjection = boxProjection;
            probe.RenderProbe();
            return probe;
        }

        private static void BoxProjection()
        {
            var cam = SetupCamera(new Vector3(0f, 5f, -9f), new Vector3(0f, 0.8f, 0.4f), 3.3f);
            MainLight(new Vector3(55f, -25f, 0f));
            RenderSettings.ambientLight = new Color(0.3f, 0.32f, 0.36f);
            ProbeRoom(-2f, false, R08.ReflectionMode.Manual);
            ProbeRoom(2f, true, R08.ReflectionMode.Manual);
            // One perspective camera per room, both looking in through the open front.
            cam.enabled = false;
            foreach (var (x, left) in new[] { (-2f, 0f), (2f, 0.5f) })
            {
                var panel = PanelCamera(cam, new Rect(left + 0.01f, 0.1f, 0.48f, 0.72f));
                panel.enabled = true;
                panel.orthographic = false;
                panel.fieldOfView = 58f;
                var eye = new Vector3(x, 1.5f, -3.4f);
                panel.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(new Vector3(x, 0.5f, 0.8f) - eye));
            }
            ScreenLabel(new Vector2(0.25f, 0.86f), "Box Projection off", 17);
            ScreenLabel(new Vector2(0.75f, 0.86f), "Box Projection on", 17);
            ScreenLabel(new Vector2(0.25f, 0.14f), "reflected walls drift from the real ones", 14);
            ScreenLabel(new Vector2(0.75f, 0.14f), "reflected walls meet the real ones", 14);

            Caption("BOX PROJECTION  |  A REALTIME PROBE IN EACH ROOM, MIRROR FLOOR",
                "dir = reflect * (distance to the box wall) + (position - probe position)    Reflection Mode: Manual");
            Footer("Same rooms. Without the projection every floor point reflects as if it stood at the probe.");
        }

        private static Cubemap Uniform(Color color)
        {
            var cube = new Cubemap(8, TextureFormat.RGBA32, true);
            var pixels = new Color[64];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = color;
            for (int face = 0; face < 6; face++) cube.SetPixels(pixels, (CubemapFace)face);
            cube.Apply(true);
            return cube;
        }

        private static void ProbeBlending()
        {
            var cam = SetupCamera(new Vector3(0f, 1.2f, -10f), new Vector3(0f, 0.3f, 0f), 4.4f);
            GameObject.Find("Screenshot Light").GetComponent<Light>().intensity = 0.6f;
            RenderSettings.ambientLight = new Color(0.1f, 0.1f, 0.12f);
            var colors = new[] { new Color(0.25f, 0.5f, 1f), new Color(1f, 0.55f, 0.15f) };
            for (int p = 0; p < 2; p++)
            {
                var probe = new GameObject("Blend probe", typeof(ReflectionProbe)).GetComponent<ReflectionProbe>();
                probe.transform.position = new Vector3(p == 0 ? -2.2f : 2.2f, 0.3f, 0f);
                probe.size = new Vector3(6f, 4f, 4f);
                probe.blendDistance = 2f;
                probe.mode = ReflectionProbeMode.Custom;
                probe.customBakedTexture = Uniform(colors[p]);
                Outline(new Vector3(probe.transform.position.x, 0.3f, 0f) + new Vector3(0f, 0f, -2.1f), 6f, 4f,
                    colors[p], 0.03f);
            }
            for (int i = 0; i < 7; i++)
            {
                float x = -4.2f + i * 1.4f;
                var sphere = Shape(PrimitiveType.Sphere, new Vector3(x, 0.3f, 0f), Vector3.zero, 1.15f,
                    ReflectionMaterial(R08.ReflectionMode.URP, Color.white, 1f, 0.9f));
                sphere.GetComponent<Renderer>().reflectionProbeUsage = ReflectionProbeUsage.BlendProbes;
            }
            ScreenLabel(Viewport(cam, new Vector3(-3f, 1.6f, 0f)), "probe A (blue)", 16);
            ScreenLabel(Viewport(cam, new Vector3(3f, 1.6f, 0f)), "probe B (orange)", 16);
            ScreenLabel(Viewport(cam, new Vector3(0f, -1.2f, 0f)), "overlap: weights from Blend Distance 2", 15);

            Caption("PROBE BLENDING  |  _REFLECTION_PROBE_BLENDING",
                "weight = saturate(min distance to the box faces / blend distance)    (CalculateProbeWeight)");
            Footer("Needs URP Asset > Lighting > Reflection Probes > Probe Blending. Spheres in the overlap mix both probes.");
        }

        private static void ReflectionsGameplay()
        {
            R08.Rendering08Scene.Create(R08.ReflectionMode.URP);
            Caption("RENDERING 08  |  REFLECTIONS",
                "A realtime probe (URP Box Projection on): mirror, rough metal and glossy plastic");
            Footer("The finished Rendering08Scene. Switch Reflection Mode, Use Reflection Probe and Box Projection.");
        }
    }
}
