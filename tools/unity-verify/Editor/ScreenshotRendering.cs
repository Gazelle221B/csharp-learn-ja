using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.UI;
using R01 = CSharpLearn.Rendering.Matrices;
using R02 = CSharpLearn.Rendering.ShaderFundamentals;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 01 (matrices) and 02 (shader fundamentals). Lessons 03-04 live in ScreenshotRendering34.cs, 05-06 in ScreenshotRendering56.cs, 07-08 in ScreenshotRendering78.cs, 09-10 in ScreenshotRendering910.cs, 11-12 in ScreenshotRendering1112.cs, 13-15 in ScreenshotRendering1315.cs, 16-18 in ScreenshotRendering1618.cs, 19-20 in ScreenshotRendering1920.cs.
    internal static partial class ScreenshotRendering
    {
        private static readonly Color AxisX = new Color32(255, 110, 100, 255);
        private static readonly Color AxisY = new Color32(110, 225, 130, 255);
        private static readonly Color AxisZ = new Color32(110, 170, 255, 255);
        private static readonly Color Ghost = new Color32(150, 166, 190, 255);
        private static readonly Color Accent = new Color32(255, 214, 102, 255);

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-matrices/grid", Grid);
            yield return Shot("01-matrices/transform-trs", TransformSteps);
            yield return Shot("01-matrices/orthographic-vs-perspective", Projections);
            yield return Shot("01-matrices/gameplay", MatricesGameplay);
            yield return Shot("02-shader-fundamentals/local-position", LocalPosition);
            yield return Shot("02-shader-fundamentals/uv-coordinates", UvCoordinates);
            yield return Shot("02-shader-fundamentals/filtering-wrap", FilteringWrap);
            yield return Shot("02-shader-fundamentals/gameplay", ShaderGameplay);
            yield return Shot("03-combining-textures/detail-texture", DetailTexture);
            yield return Shot("03-combining-textures/detail-fade", DetailFade);
            yield return Shot("03-combining-textures/texture-splatting", TextureSplatting);
            yield return Shot("03-combining-textures/gameplay", CombiningGameplay);
            yield return Shot("04-the-first-light/world-normals", WorldNormals);
            yield return Shot("04-the-first-light/diffuse-vs-specular", DiffuseVersusSpecular);
            yield return Shot("04-the-first-light/metallic-smoothness-grid", MetallicSmoothnessGrid);
            yield return Shot("04-the-first-light/gameplay", LightingGameplay);
            yield return Shot("05-multiple-lights/point-and-spot", PointAndSpot);
            yield return Shot("05-multiple-lights/light-cookies", LightCookies);
            yield return Shot("05-multiple-lights/vertex-and-sh", VertexAndSh);
            yield return Shot("05-multiple-lights/gameplay", MultipleLightsGameplay);
            yield return Shot("06-bumpiness/height-vs-normal", HeightVersusNormal);
            yield return Shot("06-bumpiness/detail-whiteout", DetailWhiteout);
            yield return Shot("06-bumpiness/tangent-space", TangentSpace);
            yield return Shot("06-bumpiness/gameplay", BumpinessGameplay);
            yield return Shot("07-shadows/shadow-map", ShadowMapIdea);
            yield return PipelineShot("07-shadows/bias-acne", BiasAndAcne);
            yield return PipelineShot("07-shadows/spot-and-point", SpotAndPointShadows, "m_AdditionalLightShadowsSupported");
            yield return PipelineShot("07-shadows/gameplay", ShadowsGameplay, "m_AdditionalLightShadowsSupported");
            yield return Shot("08-reflections/environment-map", EnvironmentMap);
            yield return Shot("08-reflections/box-projection", BoxProjection);
            yield return PipelineShot("08-reflections/probe-blending", ProbeBlending, "m_ReflectionProbeBlending");
            yield return PipelineShot("08-reflections/gameplay", ReflectionsGameplay, "m_ReflectionProbeBoxProjection");
            yield return InspectorShot("09-complex-materials/shader-gui", 760, ComplexShaderGui);
            yield return Shot("09-complex-materials/metallic-smoothness", MetallicSmoothnessMaps);
            yield return PipelineShot("09-complex-materials/emission", Emission);
            yield return Shot("09-complex-materials/gameplay", ComplexMaterialsGameplay);
            yield return PipelineShot("10-more-complexity/occlusion", Occlusion);
            yield return Shot("10-more-complexity/detail-mask", DetailMask);
            yield return InspectorShot("10-more-complexity/shader-gui", 800, MoreComplexityShaderGui);
            yield return Shot("10-more-complexity/gameplay", MoreComplexityGameplay);
            yield return PipelineShot("11-transparency/cutout", Cutout);
            yield return PipelineShot("11-transparency/fade-vs-transparent", FadeVersusTransparent);
            yield return InspectorShot("11-transparency/shader-gui", 820, TransparencyShaderGui);
            yield return Shot("11-transparency/gameplay", TransparencyGameplay);
            yield return LowResolutionShadowShot("12-semitransparent-shadows/dither-density", DitherDensity, 512);
            yield return LowResolutionShadowShot("12-semitransparent-shadows/hard-vs-soft", HardVersusSoft, 512, "m_SoftShadowsSupported");
            yield return InspectorShot("12-semitransparent-shadows/shader-gui", 860, SemitransparentShaderGui);
            yield return Shot("12-semitransparent-shadows/gameplay", SemitransparentShadowsGameplay);
            yield return DeferredShot("13-deferred-shading/gbuffer", GBufferChannels);
            yield return DeferredShot("13-deferred-shading/forward-vs-deferred", ForwardVersusDeferred);
            yield return DeferredShot("13-deferred-shading/gameplay", DeferredShadingGameplay);
            yield return DeferredShot("14-fog/fog-modes", FogModes);
            yield return DeferredShot("14-fog/distance-vs-depth", DistanceVersusDepth);
            yield return DeferredShot("14-fog/deferred-fog", DeferredFog);
            yield return DeferredShot("14-fog/gameplay", FogGameplay);
            yield return DeferredShot("15-deferred-lights/urp-vs-mine", UrpVersusMine);
            yield return DeferredShot("15-deferred-lights/world-position", WorldPositionView);
            yield return DeferredShot("15-deferred-lights/gameplay", DeferredLightsGameplay);
            yield return BakedShot("16-static-lighting/lightmap", RenderingBakedScenes.StaticLighting, LightmapImage);
            yield return BakedShot("16-static-lighting/light-probes", RenderingBakedScenes.StaticLighting, ProbeLighting);
            yield return BakedShot("16-static-lighting/directional", RenderingBakedScenes.StaticLighting, DirectionalLightmaps);
            yield return BakedShot("16-static-lighting/gameplay", RenderingBakedScenes.StaticLighting, BakedBounces);
            yield return BakedShot("17-mixed-lighting/baked-indirect", RenderingBakedScenes.MixedLighting(MixedLightingMode.IndirectOnly), BakedIndirect);
            yield return BakedShot("17-mixed-lighting/shadowmask", RenderingBakedScenes.MixedLighting(MixedLightingMode.Shadowmask), Shadowmask);
            yield return BakedShot("17-mixed-lighting/subtractive", RenderingBakedScenes.MixedLighting(MixedLightingMode.Subtractive), Subtractive);
            yield return BakedShot("18-realtime-gi-probe-volumes-lod-groups/light-off", RenderingBakedScenes.RealtimeGI, RealtimeGIOff);
            yield return BakedShot("18-realtime-gi-probe-volumes-lod-groups/lod-cross-fade", RenderingBakedScenes.RealtimeGI, LodCrossFade);
            yield return BakedShot("18-realtime-gi-probe-volumes-lod-groups/gameplay", RenderingBakedScenes.RealtimeGI, RealtimeGIOn);
            yield return Shot("19-gpu-instancing/render-mesh-instanced", RenderMeshInstancedShot);
            yield return Shot("19-gpu-instancing/lod-cross-fade", InstancingLodCrossFade);
            yield return InspectorShot("19-gpu-instancing/shader-gui", 760, InstancingShaderGui);
            yield return Shot("19-gpu-instancing/gameplay", InstancingGameplay);
            yield return Shot("20-parallax/steps", ParallaxSteps);
            yield return Shot("20-parallax/urp-lit", ParallaxUrpLit);
            yield return InspectorShot("20-parallax/shader-gui", 860, ParallaxShaderGui);
            yield return Shot("20-parallax/gameplay", ParallaxOffset);
        }

        private static Screenshot Shot(string name, Action build) =>
            new Screenshot("rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                });

        // ---- Lesson 01 ----------------------------------------------------------------

        private static void Grid()
        {
            // Seen from the -X side, the Z axis runs along the outline of the grid instead of behind it.
            var cam = SetupCamera(new Vector3(-5.4f, 4.4f, -7.2f), new Vector3(0f, -0.1f, 0f), 5.2f);
            var grid = CreateGrid("Source Grid", Vector3.zero, 5, 0.36f);
            grid.Refresh();

            var origin = new Vector3(-2.7f, -2.7f, -2.7f);
            Axis(origin, Vector3.right, 6.1f, AxisX, "X", cam);
            Axis(origin, Vector3.up, 5.9f, AxisY, "Y", cam);
            Axis(origin, Vector3.forward, 6.1f, AxisZ, "Z", cam);
            ScreenLabel(Viewport(cam, grid.GetCoordinates(0, 0, 0) + new Vector3(-0.2f, -0.9f, -0.4f)),
                "(-2, -2, -2)", 17);
            ScreenLabel(Viewport(cam, grid.GetCoordinates(4, 4, 4) + new Vector3(0.1f, 0.75f, 0f)),
                "(2, 2, 2)", 17);

            Caption("RENDERING 01  |  THE GRID BEFORE ANY TRANSFORMATION",
                $"{grid.PointCount} points (5 x 5 x 5), spacing 1, centered on the origin");
            Footer("Point color shows the grid index: more red toward +X, more green toward +Y, more blue toward +Z.");
        }

        private static void TransformSteps()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -20f), Vector3.zero, 5.1f);
            var scale = new Vector3(1.4f, 0.75f, 1f);
            var rotation = new Vector3(0f, 0f, 30f);
            var position = new Vector3(0.35f, 0.9f, 0f);
            string[] titles = { "1) Scale", "2) Scale -> Rotate", "3) Scale -> Rotate -> Move" };
            string[] details =
            {
                "scale = (1.4, 0.75, 1)",
                "then rotate Z by 30 degrees",
                "then add (0.35, 0.9, 0)",
            };

            for (int panel = 0; panel < 3; panel++)
            {
                var center = new Vector3((panel - 1) * 4.2f, 0f, 0f);
                var grid = CreateGrid($"Step {panel + 1}", center, 3, 0.34f);
                grid.gameObject.AddComponent<R01.ScaleTransformation>().scale = scale;
                if (panel >= 1) grid.gameObject.AddComponent<R01.RotationTransformation>().rotation = rotation;
                if (panel >= 2) grid.gameObject.AddComponent<R01.PositionTransformation>().position = position;
                grid.Refresh();

                // The panel origin and the outline of the grid before any transformation.
                Line(center + new Vector3(-1.9f, 0f, 1.6f), center + new Vector3(1.9f, 0f, 1.6f), AxisX, 0.025f);
                Line(center + new Vector3(0f, -2.4f, 1.6f), center + new Vector3(0f, 2.4f, 1.6f), AxisY, 0.025f);
                Outline(center + new Vector3(0f, 0f, 1.5f), 2f, 2f, Ghost, 0.03f);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 3.2f, 0f)), titles[panel], 19);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -3.1f, 0f)), details[panel], 16);
            }

            Caption("MODEL TRANSFORMATIONS  |  APPLIED ONE AFTER ANOTHER",
                "M = T_move * R * S : the matrix nearest to the point acts first");
            Footer("Gray square: the original 3 x 3 grid outline. Red and green lines: each panel's own X and Y axes.");
        }

        private static void Projections()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -20f), Vector3.zero, 4.7f);
            var model = new GameObject("Model matrices");
            var turn = model.AddComponent<R01.RotationTransformation>();
            turn.rotation = new Vector3(18f, -32f, 0f);
            var move = model.AddComponent<R01.PositionTransformation>();
            move.position = new Vector3(0f, 0f, 7f);
            var camera = model.AddComponent<R01.CameraTransformation>();
            camera.focalLength = 7f;
            Matrix4x4 world = move.Matrix * turn.Matrix;

            for (int panel = 0; panel < 2; panel++)
            {
                camera.perspective = panel == 1;
                var center = new Vector3(panel == 0 ? -2.85f : 2.85f, -0.1f, 0f);
                ProjectedGrid(world, camera, center, 4);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 3.15f, 0f)),
                    panel == 0 ? "Orthographic: z is dropped" : "Perspective: x and y divided by z", 19);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -3f, 0f)),
                    panel == 0 ? "front and back faces keep the same size" : "focalLength = 7, grid centered at z = 7", 16);
            }
            Object.Destroy(model);

            Caption("CAMERA TRANSFORMATION  |  THE SAME 4 x 4 x 4 GRID",
                "x' = x, y' = y    versus    x' = f * x / z, y' = f * y / z");
            Footer("Yellow: the front face edges. Gray: the back and side edges. Dot size follows f / z in the right panel.");
        }

        // Draws the grid points where the lesson's camera matrix puts them, nearest points in front.
        private static void ProjectedGrid(Matrix4x4 world, R01.CameraTransformation camera, Vector3 center, int resolution)
        {
            float half = (resolution - 1) * 0.5f;
            Vector3 Project(Vector3 coordinates)
            {
                Vector3 point = world.MultiplyPoint(coordinates);
                Vector3 flat = camera.Apply(point);
                // The depth only orders the dots on screen; it does not move them sideways.
                return center + new Vector3(flat.x, flat.y, point.z * 0.1f);
            }

            for (int z = 0; z < resolution; z++)
            for (int y = 0; y < resolution; y++)
            for (int x = 0; x < resolution; x++)
            {
                var coordinates = new Vector3(x - half, y - half, z - half);
                float depth = world.MultiplyPoint(coordinates).z;
                float size = camera.perspective ? camera.focalLength / depth : 1f;
                var color = new Color(Mix(x, resolution), Mix(y, resolution), Mix(z, resolution));
                Dot(Project(coordinates), 0.12f * size, color);
            }

            var corners = new Vector3[8];
            for (int i = 0; i < 8; i++)
                corners[i] = Project(new Vector3((i & 1) == 0 ? -half : half, (i & 2) == 0 ? -half : half,
                    (i & 4) == 0 ? -half : half));
            for (int i = 0; i < 8; i++)
            for (int bit = 1; bit <= 4; bit <<= 1)
            {
                int j = i | bit;
                if (j == i) continue;
                bool front = (i & 4) == 0 && (j & 4) == 0;
                Line(corners[i] + Vector3.forward * 0.05f, corners[j] + Vector3.forward * 0.05f,
                    front ? Accent : Ghost, front ? 0.045f : 0.022f);
            }
        }

        private static float Mix(int index, int resolution) => 0.15f + 0.85f * index / (resolution - 1);

        private static void MatricesGameplay()
        {
            Ambient();
            var scene = R01.Rendering01Scene.Create(8, true, false);
            scene.Rotation.rotation = new Vector3(24f, -34f, 8f);
            scene.Scale.scale = new Vector3(0.75f, 0.75f, 0.75f);
            scene.Grid.pointScale = 0.3f;
            scene.Grid.Refresh();
            scene.ViewCamera.fieldOfView = 32f;

            Caption("RENDERING 01  |  MATRICES",
                $"{scene.Grid.PointCount} points    |    Scale -> Rotate -> Move combined into one 4 x 4 matrix");
            Footer("The finished Rendering01Scene. Enable CameraTransformation to flatten the grid yourself.");
        }

        // ---- Lesson 02 ----------------------------------------------------------------

        private static R02.Rendering02Scene Helper()
        {
            var host = new GameObject("Material helper");
            host.SetActive(false);
            return host.AddComponent<R02.Rendering02Scene>();
        }

        private static GameObject Shape(PrimitiveType type, Vector3 position, Vector3 euler, float size, Material material)
        {
            var shape = GameObject.CreatePrimitive(type);
            Object.Destroy(shape.GetComponent<Collider>());
            shape.transform.SetPositionAndRotation(position, Quaternion.Euler(euler));
            shape.transform.localScale = Vector3.one * size;
            shape.GetComponent<Renderer>().sharedMaterial = material;
            return shape;
        }

        private static void LocalPosition()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            var helper = Helper();
            var material = helper.CreateMaterial(Color.white, Texture2D.whiteTexture, Vector2.one, Vector2.zero,
                R02.DebugMode.LocalPos);
            Shape(PrimitiveType.Quad, new Vector3(-2.7f, 0f, 0f), Vector3.zero, 2.2f, material);
            Shape(PrimitiveType.Cube, new Vector3(0f, 0f, 0f), new Vector3(-24f, 36f, 0f), 1.6f, material);
            Shape(PrimitiveType.Sphere, new Vector3(2.7f, 0f, 0f), Vector3.zero, 2.2f, material);

            ScreenLabel(Viewport(cam, new Vector3(-2.7f, -1.8f, 0f)), "Quad", 18);
            ScreenLabel(Viewport(cam, new Vector3(0f, -1.8f, 0f)), "Cube (rotated)", 18);
            ScreenLabel(Viewport(cam, new Vector3(2.7f, -1.8f, 0f)), "Sphere", 18);
            ScreenLabel(Viewport(cam, new Vector3(-2.7f, 1.7f, 0f)), "z = 0 everywhere", 16);
            ScreenLabel(Viewport(cam, new Vector3(0f, 1.9f, 0f)), "colors turn with the shape", 16);
            ScreenLabel(Viewport(cam, new Vector3(2.7f, 1.7f, 0f)), "front half: z < 0", 16);

            Caption("DEBUG MODE: LOCAL POS  |  VERTEX POSITION AS COLOR",
                "color = localPosition + 0.5    (red = x, green = y, blue = z)");
            Footer("Each mesh runs from -0.5 to 0.5 in its own object space, so the same shader gives the same colors.");
        }

        private static void UvCoordinates()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            var helper = Helper();
            var plain = helper.CreateMaterial(Color.white, Texture2D.whiteTexture, Vector2.one, Vector2.zero,
                R02.DebugMode.UV);
            var tiled = helper.CreateMaterial(Color.white, Texture2D.whiteTexture, new Vector2(2f, 2f),
                new Vector2(0.25f, 0.25f), R02.DebugMode.UV);
            for (int panel = 0; panel < 2; panel++)
            {
                var center = new Vector3(panel == 0 ? -2f : 2f, -0.1f, 0f);
                Shape(PrimitiveType.Quad, center, Vector3.zero, 3f, panel == 0 ? plain : tiled);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 2f, 0f)),
                    panel == 0 ? "Tiling (1, 1)  Offset (0, 0)" : "Tiling (2, 2)  Offset (0.25, 0.25)", 18);
                ScreenLabel(Viewport(cam, center + new Vector3(-1.1f, -1.8f, 0f)),
                    panel == 0 ? "(0, 0)" : "(0.25, 0.25)", 16);
                ScreenLabel(Viewport(cam, center + new Vector3(1.1f, -1.8f, 0f)),
                    panel == 0 ? "(1, 0)" : "(2.25, 0.25)", 16);
            }

            Caption("DEBUG MODE: UV  |  TEXTURE COORDINATES AS COLOR",
                "uv' = uv * tiling + offset    (red = frac(u), green = frac(v))");
            Footer("With tiling 2 the 0 to 1 gradient appears twice per axis, shifted by the offset.");
        }

        // An 8 x 8 checker whose edge texels differ, so Clamp visibly stretches them.
        private static Texture2D Checker(FilterMode filter, TextureWrapMode wrap)
        {
            var texture = new Texture2D(8, 8, TextureFormat.RGBA32, false) { filterMode = filter, wrapMode = wrap };
            var colors = new[] { R02.Rendering02Scene.BottomLeft, R02.Rendering02Scene.BottomRight,
                R02.Rendering02Scene.TopLeft, R02.Rendering02Scene.TopRight };
            var pixels = new Color32[64];
            for (int y = 0; y < 8; y++)
            for (int x = 0; x < 8; x++)
            {
                Color32 color = colors[(x >= 4 ? 1 : 0) + (y >= 4 ? 2 : 0)];
                pixels[y * 8 + x] = (x + y) % 2 == 0 ? color : new Color32(240, 240, 245, 255);
            }
            texture.SetPixels32(pixels);
            texture.Apply(false);
            return texture;
        }

        private static void FilteringWrap()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.9f);
            var helper = Helper();
            var panels = new (string title, FilterMode filter, TextureWrapMode wrap, float tiling, Vector3 center)[]
            {
                ("Filter: Point", FilterMode.Point, TextureWrapMode.Repeat, 1f, new Vector3(-1.9f, 1.1f, 0f)),
                ("Filter: Bilinear", FilterMode.Bilinear, TextureWrapMode.Repeat, 1f, new Vector3(1.9f, 1.1f, 0f)),
                ("Wrap: Repeat (tiling 2)", FilterMode.Point, TextureWrapMode.Repeat, 2f, new Vector3(-1.9f, -1.75f, 0f)),
                ("Wrap: Clamp (tiling 2)", FilterMode.Point, TextureWrapMode.Clamp, 2f, new Vector3(1.9f, -1.75f, 0f)),
            };
            foreach (var panel in panels)
            {
                var material = helper.CreateMaterial(Color.white, Checker(panel.filter, panel.wrap),
                    Vector2.one * panel.tiling, Vector2.zero, R02.DebugMode.Texture);
                Shape(PrimitiveType.Quad, panel.center, Vector3.zero, 2.1f, material);
                ScreenLabel(Viewport(cam, panel.center + new Vector3(0f, 1.27f, 0f)), panel.title, 17);
            }

            Caption("TEXTURE SETTINGS  |  AN 8 x 8 PIXEL IMAGE ENLARGED",
                "Top: how colors between pixels are chosen    Bottom: what happens outside 0 to 1");
            Footer("Point keeps hard pixels, Bilinear blends neighbors. Repeat starts over, Clamp stretches the edge pixels.");
        }

        private static void ShaderGameplay()
        {
            var scene = R02.Rendering02Scene.Create(R02.DebugMode.Texture, new Vector2(2f, 2f));
            scene.SurfaceMaterial.SetColor("_Tint", new Color(1f, 0.88f, 0.8f, 1f));
            scene.SphereRenderer.transform.localRotation = Quaternion.Euler(18f, 32f, 0f);

            Caption("RENDERING 02  |  SHADER FUNDAMENTALS",
                "My First Shader: texture x tint (1, 0.88, 0.8)    |    tiling (2, 2)");
            Footer("The finished Rendering02Scene: one material shared by a quad and a sphere.");
        }

        // ---- Shared helpers ------------------------------------------------------------

        private static void Ambient()
        {
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.45f, 0.47f, 0.52f);
        }

        private static Camera SetupCamera(Vector3 eye, Vector3 target, float orthographicSize)
        {
            Ambient();
            var camera = new GameObject("Screenshot Camera", typeof(Camera)).GetComponent<Camera>();
            camera.tag = "MainCamera";
            camera.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(target - eye, Vector3.up));
            camera.orthographic = true;
            camera.orthographicSize = orthographicSize;
            camera.nearClipPlane = 0.05f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color32(26, 36, 51, 255);

            var light = new GameObject("Screenshot Light", typeof(Light)).GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.1f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(40f, -25f, 0f);
            return camera;
        }

        private static R01.TransformationGrid CreateGrid(string name, Vector3 position, int resolution, float pointScale)
        {
            var host = new GameObject(name);
            host.SetActive(false);
            host.transform.position = position;
            var grid = host.AddComponent<R01.TransformationGrid>();
            grid.gridResolution = resolution;
            grid.pointScale = pointScale;
            host.SetActive(true);
            return grid;
        }

        private static Material Unlit(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        private static void Dot(Vector3 point, float radius, Color color)
        {
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            Object.Destroy(sphere.GetComponent<Collider>());
            sphere.transform.position = point;
            sphere.transform.localScale = Vector3.one * (radius * 2f);
            sphere.GetComponent<Renderer>().sharedMaterial = Unlit(color);
        }

        private static void Line(Vector3 start, Vector3 end, Color color, float width)
        {
            var line = new GameObject("Annotation Line").AddComponent<LineRenderer>();
            line.sharedMaterial = Unlit(color);
            line.positionCount = 2;
            line.SetPositions(new[] { start, end });
            line.widthMultiplier = width;
            line.numCapVertices = 3;
        }

        private static void Outline(Vector3 center, float width, float height, Color color, float lineWidth)
        {
            var corners = new[] { new Vector3(-1f, -1f), new Vector3(1f, -1f), new Vector3(1f, 1f), new Vector3(-1f, 1f) }
                .Select(c => center + new Vector3(c.x * width * 0.5f, c.y * height * 0.5f, 0f)).ToArray();
            for (int i = 0; i < 4; i++) Line(corners[i], corners[(i + 1) % 4], color, lineWidth);
        }

        private static void Axis(Vector3 origin, Vector3 direction, float length, Color color, string name, Camera camera)
        {
            Line(origin, origin + direction * length, color, 0.05f);
            Dot(origin + direction * length, 0.12f, color);
            ScreenLabel(Viewport(camera, origin + direction * (length + 0.45f)), name, 20);
        }

        private static Vector2 Viewport(Camera camera, Vector3 point) => camera.WorldToViewportPoint(point);

        // Screen-space label with a dark backing box. viewport: (0,0) bottom-left .. (1,1) top-right.
        private static void ScreenLabel(Vector2 viewport, string value, int fontSize)
        {
            var canvas = new GameObject("Screen label", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 5;
            var box = new GameObject("Label background", typeof(RectTransform), typeof(Image));
            box.transform.SetParent(canvas.transform, false);
            box.GetComponent<Image>().color = new Color32(18, 26, 38, 235);
            var text = CreateText(box.transform, value, fontSize, TextAnchor.MiddleCenter);
            var boxRect = box.GetComponent<RectTransform>();
            boxRect.anchorMin = viewport;
            boxRect.anchorMax = viewport;
            boxRect.pivot = new Vector2(0.5f, 0.5f);
            boxRect.anchoredPosition = Vector2.zero;
            boxRect.sizeDelta = new Vector2(text.preferredWidth + 18f, text.preferredHeight + 10f);
            var textRect = text.rectTransform;
            textRect.anchorMin = Vector2.zero;
            textRect.anchorMax = Vector2.one;
            textRect.sizeDelta = Vector2.zero;
        }

        private static Text CreateText(Transform parent, string value, int fontSize, TextAnchor alignment)
        {
            var item = new GameObject("Text", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(parent, false);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = fontSize;
            text.alignment = alignment;
            text.color = Color.white;
            text.horizontalOverflow = HorizontalWrapMode.Overflow;
            text.verticalOverflow = VerticalWrapMode.Overflow;
            text.text = value;
            return text;
        }

        private static void Banner(string name, string value, int fontSize, bool top)
        {
            var canvas = new GameObject(name, typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var text = CreateText(canvas.transform, value, fontSize, top ? TextAnchor.UpperCenter : TextAnchor.LowerCenter);
            text.lineSpacing = 1.35f;
            var rect = text.rectTransform;
            rect.anchorMin = new Vector2(0f, top ? 1f : 0f);
            rect.anchorMax = new Vector2(1f, top ? 1f : 0f);
            rect.pivot = new Vector2(0.5f, top ? 1f : 0f);
            rect.anchoredPosition = new Vector2(0f, top ? -22f : 22f);
            rect.sizeDelta = new Vector2(-40f, top ? 90f : 54f);
        }

        private static void Caption(string title, string detail) => Banner("Rendering caption", title + "\n" + detail, 21, true);

        private static void Footer(string value) => Banner("Rendering footer", value, 17, false);
    }
}
