using System;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using R09 = CSharpLearn.Rendering.ComplexMaterials;
using R10 = CSharpLearn.Rendering.MoreComplexity;

namespace UnityVerify
{
    // Rendering series, lessons 09 (complex materials) and 10 (more complexity).
    internal static partial class ScreenshotRendering
    {
        // Material inspector shots: the custom ShaderGUI drawn by the Inspector window.
        private static Screenshot InspectorShot(string name, int height, Action prepare) =>
            new Screenshot("rendering/" + name, "InspectorWindow", 560, height, prepare);

        // ---- Lesson 09 ----------------------------------------------------------------

        private static R09.Rendering09Scene ComplexHelper()
        {
            var host = new GameObject("Complex materials helper");
            host.SetActive(false);
            return host.AddComponent<R09.Rendering09Scene>();
        }

        private static Material CircuitMaterial(R09.Rendering09Scene helper, bool metallicMap, R09.SmoothnessSource source, bool emission)
        {
            var material = helper.CreateMaterial(Color.white, 0f, 1f);
            material.name = "Circuit";
            material.SetTexture("_MainTex", R09.Rendering09Scene.CreateCircuitAlbedo(R09.Rendering09Scene.TextureSize));
            R09.Rendering09Scene.SetMetallicMap(material,
                metallicMap ? R09.Rendering09Scene.CreateCircuitMetallic(R09.Rendering09Scene.TextureSize) : null);
            R09.ComplexMaterialKeywords.SetSmoothnessSource(material, source);
            R09.Rendering09Scene.SetEmission(material,
                emission ? R09.Rendering09Scene.CreateCircuitEmission(R09.Rendering09Scene.TextureSize) : null,
                emission ? helper.circuitEmission : Color.black);
            return material;
        }

        private static Material LavaMaterial(R09.Rendering09Scene helper)
        {
            var material = helper.CreateMaterial(Color.white, 0f, 1f);
            material.SetTexture("_MainTex", R09.Rendering09Scene.CreateLavaAlbedo(R09.Rendering09Scene.TextureSize));
            R09.ComplexMaterialKeywords.SetSmoothnessSource(material, R09.SmoothnessSource.Albedo);
            R09.Rendering09Scene.SetEmission(material, R09.Rendering09Scene.CreateLavaEmission(R09.Rendering09Scene.TextureSize),
                helper.lavaEmission);
            return material;
        }

        private static void SkyReflections(R09.Rendering09Scene helper)
        {
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture =
                R09.Rendering09Scene.CreateSkyCubemap(64, helper.skyTop, helper.skyHorizon, helper.groundColor);
        }

        private static void ComplexShaderGui()
        {
            var helper = ComplexHelper();
            Selection.activeObject = CircuitMaterial(helper, true, R09.SmoothnessSource.Metallic, true);
        }

        private static void MetallicSmoothnessMaps()
        {
            var cam = SetupCamera(new Vector3(0f, 1.2f, -10f), new Vector3(0f, 0.15f, 0f), 3.2f);
            MainLight(new Vector3(30f, -35f, 0f));
            RenderSettings.ambientLight = new Color(0.14f, 0.15f, 0.18f);
            var helper = ComplexHelper();
            SkyReflections(helper);

            var spheres = new (string title, string detail, bool map, R09.SmoothnessSource source)[]
            {
                ("no Metallic map", "Metallic 0, Smoothness 1 everywhere", false, R09.SmoothnessSource.Uniform),
                ("Metallic (R) map", "traces metal, Smoothness 1 everywhere", true, R09.SmoothnessSource.Uniform),
                ("+ Smoothness from Metallic (A)", "traces 0.9, board 0.35", true, R09.SmoothnessSource.Metallic),
            };
            for (int i = 0; i < spheres.Length; i++)
            {
                var center = new Vector3((i - 1) * 2.75f, 0f, 0f);
                var sphere = Shape(PrimitiveType.Sphere, center, new Vector3(0f, 200f, 0f), 2.3f,
                    CircuitMaterial(helper, spheres[i].map, spheres[i].source, false));
                sphere.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.7f, 0f)), spheres[i].title, 16);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -1.65f, 0f)), spheres[i].detail, 14);
            }

            Caption("METALLIC AND SMOOTHNESS MAPS  |  ONE TEXTURE, TWO CHANNELS",
                "_METALLIC_MAP: metallic = map.r    _SMOOTHNESS_METALLIC: smoothness = map.a * _Smoothness");
            Footer("Only the copper traces reflect the sky. Reading A makes the green board rough and the traces glossy.");
        }

        private static void Emission()
        {
            var cam = SetupCamera(new Vector3(0f, 1.4f, -10f), new Vector3(0f, 0.1f, 0f), 3.1f);
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(35f, -30f, 0f));
            RenderSettings.ambientLight = new Color(0.04f, 0.04f, 0.05f);
            var helper = ComplexHelper();
            SkyReflections(helper);
            // Without the metallic map the copper traces stay visible even though reflections are off here.
            var circuit = CircuitMaterial(helper, false, R09.SmoothnessSource.Uniform, true);
            circuit.SetFloat("_Smoothness", 0.5f);
            var lava = LavaMaterial(helper);
            foreach (var material in new[] { circuit, lava }) R09.Rendering09Scene.SetReflectionMode(material, R09.ReflectionMode.Off);
            Shape(PrimitiveType.Sphere, new Vector3(-1.2f, 0f, 0f), new Vector3(0f, 200f, 0f), 2.1f, circuit);
            Shape(PrimitiveType.Sphere, new Vector3(1.2f, 0f, 0f), new Vector3(0f, 160f, 0f), 2.1f, lava);

            var panels = new (string title, string detail, float intensity)[]
            {
                ("Light on", "lit surface + emission", 1.1f),
                ("Light off", "only the emission is left", 0f),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i * 0.5f, 0.1f, 0.5f, 0.72f));
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2(0.25f + i * 0.5f, 0.14f), panels[i].detail, 15);
            }
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                if (light == null) return;
                int index = Array.IndexOf(cameras, camera);
                if (index >= 0) light.intensity = panels[index].intensity;
            });

            Caption("EMISSION  |  ADDED AFTER THE LIGHTING",
                "_EMISSION_MAP: emission = map.rgb * _EmissionColor    color += emission    [HDR] color");
            Footer("Left: circuit LEDs (cyan). Right: lava cracks (orange). Turning the light off leaves only the glow.");
        }

        private static void ComplexMaterialsGameplay()
        {
            R09.Rendering09Scene.Create(R09.ReflectionMode.URP);
            Caption("RENDERING 09  |  COMPLEX MATERIALS",
                "A circuit board (metallic map, smoothness from A, LED emission) and glowing lava rock");
            Footer("The finished Rendering09Scene. Try Use Metallic Map, the Smoothness sources, Use Emission Map and the light.");
        }

        // ---- Lesson 10 ----------------------------------------------------------------

        private static R10.Rendering10Scene ComplexityHelper()
        {
            var host = new GameObject("More complexity helper");
            host.SetActive(false);
            return host.AddComponent<R10.Rendering10Scene>();
        }

        // The tile material of the finished scene, with every map switch given here.
        private static Material TileMaterial(R10.Rendering10Scene helper, bool occlusion, float strength, bool detail, bool detailMask)
        {
            const int size = R10.Rendering10Scene.TextureSize;
            var material = helper.CreateMaterial(Color.white, 0f, 1f);
            material.SetTexture("_MainTex", R10.Rendering10Scene.CreateTileAlbedo(size));
            material.SetTextureScale("_MainTex", Vector2.one);
            material.SetTextureScale("_DetailTex", Vector2.one * 4f);
            var mask = R10.Rendering10Scene.CreateTileMask(size);
            R10.MoreComplexityKeywords.SetTexture(material, "_NormalMap",
                R10.Rendering10Scene.CreateNormalMapFromHeights(size, R10.Rendering10Scene.TileHeight, 6f, "Tile Normals"));
            R10.MoreComplexityKeywords.SetTexture(material, "_MetallicMap", mask);
            R10.MoreComplexityKeywords.SetSmoothnessSource(material, R10.SmoothnessSource.Metallic);
            R10.MoreComplexityKeywords.SetTexture(material, "_OcclusionMap", occlusion ? mask : null);
            material.SetFloat("_OcclusionStrength", strength);
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailTex", detail ? R10.Rendering10Scene.CreateDetailAlbedo(size) : null);
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailNormalMap", detail
                ? R10.Rendering10Scene.CreateNormalMapFromHeights(size, R10.Rendering10Scene.GrainHeight, 3f, "Detail Normals")
                : null);
            R10.MoreComplexityKeywords.SetTexture(material, "_DetailMask",
                detail && detailMask ? R10.Rendering10Scene.CreateDetailMask(size) : null);
            return material;
        }

        private static void SkyReflections(R10.Rendering10Scene helper)
        {
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture =
                R10.Rendering10Scene.CreateSkyCubemap(64, helper.skyTop, helper.skyHorizon, helper.groundColor);
        }

        // A grayscale picture of one channel, for the insets.
        private static Texture2D ChannelPicture(int size, Func<int, int, float> value)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false, true) { filterMode = FilterMode.Point };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float v = value(x, y);
                    pixels[y * size + x] = new Color(v, v, v, 1f);
                }
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        private static void Occlusion()
        {
            var cam = SetupCamera(new Vector3(0f, 6f, -4.2f), new Vector3(0f, 0f, 0.15f), 1.25f);
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            MainLight(new Vector3(55f, -30f, 0f));
            light.intensity = 0.35f;
            RenderSettings.ambientLight = new Color(0.62f, 0.64f, 0.7f);
            var helper = ComplexityHelper();
            SkyReflections(helper);
            var material = TileMaterial(helper, true, 1f, false, false);
            Shape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), 2f, material);

            var panels = new (string title, string detail, bool occlusion, float strength)[]
            {
                ("Occlusion off", "joints as bright as the tiles", false, 1f),
                ("Strength 0.5", "lerp(1, G, 0.5)", true, 0.5f),
                ("Strength 1", "joints keep only 20 % of indirect light", true, 1f),
            };
            var cameras = new Camera[panels.Length];
            for (int i = 0; i < panels.Length; i++)
            {
                cameras[i] = PanelCamera(cam, new Rect(i / 3f + 0.005f, 0.1f, 1f / 3f - 0.01f, 0.58f));
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.72f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / 3f, 0.14f), panels[i].detail, 14);
            }
            cam.enabled = false;
            BeforeEachCamera(camera =>
            {
                int index = Array.IndexOf(cameras, camera);
                if (index < 0 || material == null) return;
                R10.MoreComplexityKeywords.SetKeyword(material, "_OCCLUSION_MAP", panels[index].occlusion);
                material.SetFloat("_OcclusionStrength", panels[index].strength);
            });

            TextureInset(ChannelPicture(R10.Rendering10Scene.TextureSize, R10.Rendering10Scene.TileOcclusion),
                new Vector2(0.92f, 0.78f), 90f, "Occlusion (G)");

            Caption("OCCLUSION MAP  |  ONLY INDIRECT LIGHT IS DARKENED",
                "_OCCLUSION_MAP: occlusion = lerp(1, map.g, _OcclusionStrength)    (ambient + reflection) * occlusion");
            Footer("Strong ambient, weak sun. The direct sunlight is not multiplied, just like URP's GlobalIllumination.");
        }

        private static void DetailMask()
        {
            var cam = SetupCamera(new Vector3(0f, 6f, -4.2f), new Vector3(0f, 0f, 0.15f), 1.25f);
            MainLight(new Vector3(40f, -35f, 0f));
            RenderSettings.ambientLight = new Color(0.36f, 0.38f, 0.43f);
            var helper = ComplexityHelper();
            SkyReflections(helper);
            var withoutMask = TileMaterial(helper, true, 1f, true, false);
            var withMask = TileMaterial(helper, true, 1f, true, true);
            Shape(PrimitiveType.Quad, new Vector3(-20f, 0f, 0f), new Vector3(90f, 0f, 0f), 2f, withoutMask);
            Shape(PrimitiveType.Quad, new Vector3(20f, 0f, 0f), new Vector3(90f, 0f, 0f), 2f, withMask);

            cam.enabled = false;
            foreach (var (x, left, title, detail) in new[]
            {
                (-20f, 0f, "No Detail Mask", "grain on every tile"),
                (20f, 0.5f, "Detail Mask (A)", "grain only where the mask is white"),
            })
            {
                var panel = PanelCamera(cam, new Rect(left + 0.01f, 0.1f, 0.48f, 0.58f));
                panel.enabled = true;
                panel.transform.position += new Vector3(x, 0f, 0f);
                ScreenLabel(new Vector2(left + 0.25f, 0.72f), title, 17);
                ScreenLabel(new Vector2(left + 0.25f, 0.14f), detail, 15);
            }
            TextureInset(ChannelPicture(R10.Rendering10Scene.TextureSize,
                    (x, y) => R10.Rendering10Scene.IsDetailTile(x, y) ? 1f : 0f),
                new Vector2(0.94f, 0.8f), 90f, "mask (A)");

            Caption("DETAIL MASK  |  WHERE THE SECONDARY MAPS APPLY",
                "_DETAIL_MASK: mask = map.a    lerp(no detail, with detail, mask) for the albedo and the normal");
            Footer("Same tiles and detail maps. The mask turns the detail albedo and the detail normals off together.");
        }

        private static void MoreComplexityShaderGui()
        {
            var helper = ComplexityHelper();
            var floor = TileMaterial(helper, true, 1f, true, true);
            floor.name = "Tiles";
            Selection.activeObject = floor;
        }

        private static void MoreComplexityGameplay()
        {
            R10.Rendering10Scene.Create(R10.ReflectionMode.URP);
            Caption("RENDERING 10  |  MORE COMPLEXITY",
                "Tiles with an occlusion map in the joints, metal studs, and grain only on the checkered tiles");
            Footer("The finished Rendering10Scene. Try Use Occlusion Map, Occlusion Strength, Use Detail Mask and the detail maps.");
        }
    }
}
