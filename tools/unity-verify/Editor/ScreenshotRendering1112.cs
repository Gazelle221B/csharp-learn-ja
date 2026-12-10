using System;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using R11 = CSharpLearn.Rendering.Transparency;
using R12 = CSharpLearn.Rendering.SemitransparentShadows;

namespace UnityVerify
{
    // Rendering series, lessons 11 (transparency) and 12 (semitransparent shadows).
    internal static partial class ScreenshotRendering
    {
        // ---- Lesson 11 ----------------------------------------------------------------

        private static R11.Rendering11Scene TransparencyHelper()
        {
            var host = new GameObject("Transparency helper");
            host.SetActive(false);
            return host.AddComponent<R11.Rendering11Scene>();
        }

        private static Material TransparencyFloor(R11.Rendering11Scene helper)
        {
            var floor = helper.CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture("_MainTex", R11.Rendering11Scene.CreateChecker(R11.Rendering11Scene.TextureSize));
            floor.SetTextureScale("_MainTex", new Vector2(4f, 4f));
            return floor;
        }

        private static Material SpotMaterial(R11.Rendering11Scene helper, R11.RenderingMode mode)
        {
            var material = helper.CreateMaterial(new Color(0.55f, 0.85f, 0.95f, 1f), 0f, 0.9f);
            material.name = "Spots";
            material.SetTexture("_MainTex", R11.Rendering11Scene.CreateSpotTexture(R11.Rendering11Scene.TextureSize));
            material.SetTextureScale("_MainTex", new Vector2(2f, 1f));
            R11.TransparencyKeywords.SetRenderingMode(material, mode);
            return material;
        }

        private static void SkyReflections(R11.Rendering11Scene helper)
        {
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture =
                R11.Rendering11Scene.CreateSkyCubemap(64, helper.skyTop, helper.skyHorizon, helper.groundColor);
        }

        private static void Cutout()
        {
            var cam = SetupCamera(new Vector3(0f, 3.2f, -7f), new Vector3(0.35f, 0.55f, 0.6f), 1.75f);
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(50f, -35f, 0f));
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.3f, 0.32f, 0.37f);
            var helper = TransparencyHelper();
            SkyReflections(helper);
            Shape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.6f), new Vector3(90f, 0f, 0f), 4.5f, TransparencyFloor(helper));
            var sphere = SpotMaterial(helper, R11.RenderingMode.Cutout);
            Shape(PrimitiveType.Sphere, new Vector3(0f, 0.85f, 0f), new Vector3(0f, 30f, 0f), 1.55f, sphere);

            float[] cutoffs = { 0.25f, 0.5f, 0.75f };
            var cameras = new Camera[cutoffs.Length];
            for (int i = 0; i < cutoffs.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i / 3f + 0.005f, 0.1f, 1f / 3f - 0.01f, 0.6f));
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.74f), $"_Cutoff {cutoffs[i]}", 17);
            }
            ScreenLabel(new Vector2(0.5f, 0.14f), "Pixels with alpha below _Cutoff are thrown away, in the color and in the shadow", 15);
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index >= 0 && sphere != null) sphere.SetFloat("_Cutoff", cutoffs[index]);
            });
            TextureInset(ChannelPicture(R11.Rendering11Scene.TextureSize,
                    (x, y) => R11.Rendering11Scene.SpotAlpha(x, y, R11.Rendering11Scene.TextureSize)),
                new Vector2(0.93f, 0.8f), 90f, "alpha (A)");

            Caption("CUTOUT  |  clip(alpha - _Cutoff)",
                "_RENDERING_CUTOUT    RenderQueue AlphaTest (2450)    RenderType TransparentCutout");
            Footer("The same sphere with three cutoff values. The shadow caster clips the same pixels, so light passes the holes.");
        }

        private static void FadeVersusTransparent()
        {
            var cam = SetupCamera(new Vector3(0f, 1.6f, -7f), new Vector3(0f, 1f, 0f), 1.55f);
            MainLight(new Vector3(30f, -40f, 0f));
            GameObject.Find("Screenshot Light").GetComponent<Light>().intensity = 1.2f;
            RenderSettings.ambientLight = new Color(0.3f, 0.32f, 0.37f);
            var helper = TransparencyHelper();
            SkyReflections(helper);
            var wall = helper.CreateMaterial(Color.white, 0f, 0.3f);
            wall.SetTexture("_MainTex", R11.Rendering11Scene.CreateStripes(R11.Rendering11Scene.TextureSize));
            wall.SetTextureScale("_MainTex", new Vector2(2f, 1f));
            Shape(PrimitiveType.Quad, new Vector3(0f, 1f, 1.6f), Vector3.zero, 3.6f, wall);
            var glass = helper.CreateMaterial(new Color(0.7f, 0.9f, 1f, 1f), 0f, 0.95f);
            Shape(PrimitiveType.Sphere, new Vector3(0f, 1f, 0f), Vector3.zero, 1.7f, glass).GetComponent<Renderer>()
                .shadowCastingMode = ShadowCastingMode.Off;

            var panels = new (string title, string detail, R11.RenderingMode mode, float alpha)[]
            {
                ("Opaque", "alpha is not used", R11.RenderingMode.Opaque, 1f),
                ("Fade  alpha 0.25", "highlight and sky fade too", R11.RenderingMode.Fade, 0.25f),
                ("Transparent  alpha 0.25", "highlight and sky stay", R11.RenderingMode.Transparent, 0.25f),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i / 3f + 0.005f, 0.1f, 1f / 3f - 0.01f, 0.6f));
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.74f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 15);
            }
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0 || glass == null) return;
                R11.TransparencyKeywords.SetRenderingMode(glass, panels[index].mode);
                glass.SetColor("_Tint", new Color(0.7f, 0.9f, 1f, panels[index].alpha));
            });

            Caption("FADE VS TRANSPARENT  |  WHAT THE ALPHA MULTIPLIES",
                "Fade: Blend SrcAlpha OneMinusSrcAlpha    Transparent: diffuse *= alpha, Blend One OneMinusSrcAlpha");
            Footer("A glass ball in front of the stripes. Fade dims the whole ball; Transparent keeps the reflected light.");
        }

        private static void TransparencyShaderGui()
        {
            var helper = TransparencyHelper();
            var material = SpotMaterial(helper, R11.RenderingMode.Cutout);
            material.name = "Cutout Spots";
            Selection.activeObject = material;
        }

        private static void TransparencyGameplay()
        {
            R11.Rendering11Scene.Create(R11.ReflectionMode.URP);
            Caption("RENDERING 11  |  TRANSPARENCY",
                "Opaque, Cutout, Fade and Transparent spheres with the same spotted alpha, in front of a striped wall");
            Footer("The finished Rendering11Scene. Try Alpha Cutoff, Tint Alpha, Smoothness and Transparent Shadows.");
        }

        // ---- Lesson 12 ----------------------------------------------------------------

        private static int? savedShadowResolution;

        // Like PipelineShot, but also lowers the main light shadow-map resolution so the dither dots are visible.
        // The resolution and any pipeline flags go back to their old values when the shot is done.
        private static Screenshot LowResolutionShadowShot(string name, Action build, int resolution, params string[] flags) =>
            new Screenshot("rendering/" + name, "GameView", 1040, 840, () => { },
                play: true, playFrames: 6, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    SetPipelineFlags(flags);
                    if (QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)
                    {
                        if (savedShadowResolution == null) savedShadowResolution = pipeline.mainLightShadowmapResolution;
                        pipeline.mainLightShadowmapResolution = resolution;
                    }
                    build();
                }, restoreWindow: () =>
                {
                    RestorePipeline();
                    if (savedShadowResolution != null && QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)
                        pipeline.mainLightShadowmapResolution = savedShadowResolution.Value;
                    savedShadowResolution = null;
                });

        private static R12.Rendering12Scene ShadowsHelper()
        {
            var host = new GameObject("Semitransparent shadows helper");
            host.SetActive(false);
            return host.AddComponent<R12.Rendering12Scene>();
        }

        private static Material ShadowFloor(R12.Rendering12Scene helper)
        {
            var floor = helper.CreateMaterial(new Color(0.95f, 0.95f, 0.95f, 1f), 0f, 0.1f);
            floor.SetTexture("_MainTex", R12.Rendering12Scene.CreateChecker(R12.Rendering12Scene.TextureSize));
            floor.SetTextureScale("_MainTex", new Vector2(4f, 4f));
            return floor;
        }

        // A tile that only casts a shadow: Fade with semitransparent shadows and a uniform alpha.
        private static GameObject ShadowTile(R12.Rendering12Scene helper, Vector3 position, Vector2 size, float alpha, Texture texture = null)
        {
            var material = helper.CreateMaterial(new Color(1f, 1f, 1f, alpha), 0f, 0.5f);
            if (texture != null) material.SetTexture("_MainTex", texture);
            R12.SemitransparentShadowKeywords.SetRenderingMode(material, R12.RenderingMode.Fade);
            R12.SemitransparentShadowKeywords.SetShadowMode(material, R12.ShadowMode.Semitransparent);
            var tile = Shape(PrimitiveType.Quad, position, new Vector3(90f, 0f, 0f), 1f, material);
            tile.transform.localScale = new Vector3(size.x, size.y, 1f);
            tile.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.ShadowsOnly;
            return tile;
        }

        private static void DitherDensity()
        {
            var cam = SetupCamera(new Vector3(0f, 8f, 0f), Vector3.zero, 1.6f);
            cam.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            cam.farClipPlane = 12f;
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(90f, 0f, 0f));
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.12f, 0.13f, 0.16f);
            var helper = ShadowsHelper();
            var floor = Shape(PrimitiveType.Quad, new Vector3(0f, 0f, -0.15f), new Vector3(90f, 0f, 0f), 1f, ShadowFloor(helper));
            floor.transform.localScale = new Vector3(3.9f, 2.36f, 1f);

            float[] alphas = { 0f, 0.25f, 0.5f, 0.75f, 1f };
            for (int i = 0; i < alphas.Length; i++)
            {
                var center = new Vector3((i - 2) * 0.76f, 1.2f, -0.15f);
                ShadowTile(helper, center, new Vector2(0.6f, 1.3f), alphas[i]);
                int dark = Mathf.RoundToInt(alphas[i] * 16f);
                ScreenLabel(Viewport(cam, new Vector3(center.x, 0f, 0.82f)), $"alpha {alphas[i]}", 16);
                ScreenLabel(Viewport(cam, new Vector3(center.x, 0f, -1.12f)), $"{dark}/16 block", 15);
            }

            Caption("SEMITRANSPARENT SHADOWS  |  DITHERING",
                "clip(alpha - DitherThreshold(positionCS.xy))    4 x 4 Bayer matrix, one threshold per shadow-map pixel");
            Footer("Five tiles cast shadows from straight above (hard shadows). More alpha, more shadow-map pixels block the light.");
        }

        private static void HardVersusSoft()
        {
            var cam = SetupCamera(new Vector3(0f, 8f, 0f), Vector3.zero, 0.75f);
            cam.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
            cam.farClipPlane = 12f;
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(90f, 0f, 0f));
            light.shadows = LightShadows.Hard;
            RenderSettings.ambientLight = new Color(0.12f, 0.13f, 0.16f);
            var helper = ShadowsHelper();
            Shape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), 8f, ShadowFloor(helper));
            ShadowTile(helper, new Vector3(0f, 1.2f, 0f), new Vector2(1.2f, 0.9f), 1f,
                R12.Rendering12Scene.CreateGradientTexture(R12.Rendering12Scene.TextureSize));

            var panels = new (string title, string detail, LightShadows shadows)[]
            {
                ("Hard shadows", "every shadow-map pixel is a dot", LightShadows.Hard),
                ("Soft shadows", "the filter blurs the dots into gray", LightShadows.Soft),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i * 0.5f + 0.005f, 0.1f, 0.49f, 0.64f));
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 15);
            }
            ScreenLabel(new Vector2(0.5f, 0.79f), "alpha 0 -> 1", 15);
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index >= 0 && light != null) light.shadows = panels[index].shadows;
            });

            Caption("HARD VS SOFT FILTERING  |  THE SAME DITHERED SHADOW",
                "Left to right the tile goes from alpha 0 to alpha 1. Soft shadows average neighbouring shadow-map pixels.");
            Footer("The dots stick to the shadow map, so a moving object makes them swim. Soft filtering hides them better.");
        }

        private static void SemitransparentShaderGui()
        {
            var helper = ShadowsHelper();
            var material = helper.CreateMaterial(new Color(0.3f, 0.85f, 0.75f, 1f), 0f, 0.6f);
            material.name = "Glass Panel";
            material.SetTexture("_MainTex", R12.Rendering12Scene.CreateGradientTexture(R12.Rendering12Scene.TextureSize));
            R12.SemitransparentShadowKeywords.SetRenderingMode(material, R12.RenderingMode.Fade);
            R12.SemitransparentShadowKeywords.SetShadowMode(material, R12.ShadowMode.Semitransparent);
            Selection.activeObject = material;
        }

        private static void SemitransparentShadowsGameplay()
        {
            R12.Rendering12Scene.Create(R12.ReflectionMode.URP);
            Caption("RENDERING 12  |  SEMITRANSPARENT SHADOWS",
                "Fade panels (alpha 0 -> 1) with Cutout / Semitransparent / Off shadows, and a glass ball");
            Footer("The finished Rendering12Scene. Try the shadow modes, Panel Alpha, Alpha Cutoff and Sphere Alpha.");
        }
    }
}
