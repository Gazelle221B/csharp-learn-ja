using UnityEngine;
using UnityEngine.UI;
using R03 = CSharpLearn.Rendering.CombiningTextures;
using R04 = CSharpLearn.Rendering.TheFirstLight;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 03 (combining textures) and 04 (the first light).
    internal static partial class ScreenshotRendering
    {
        private static readonly Color CorrectNormal = new Color32(110, 225, 130, 255);
        private static readonly Color WrongNormal = new Color32(255, 110, 100, 255);
        private static readonly Color LessonAlbedo = new Color(0.95f, 0.55f, 0.3f, 1f);

        // ---- Lesson 03 ----------------------------------------------------------------

        private static R03.Rendering03Scene TextureHelper()
        {
            var host = new GameObject("Texture helper");
            host.SetActive(false);
            return host.AddComponent<R03.Rendering03Scene>();
        }

        private static Material UnlitTexture(Texture texture, Vector2 tiling)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", Color.white);
            material.SetTexture("_BaseMap", texture);
            material.SetTextureScale("_BaseMap", tiling);
            return material;
        }

        private static Texture2D Gray()
        {
            var texture = new Texture2D(2, 2, TextureFormat.RGBA32, false);
            texture.SetPixels32(new[] { new Color32(128, 128, 128, 255), new Color32(128, 128, 128, 255),
                new Color32(128, 128, 128, 255), new Color32(128, 128, 128, 255) });
            texture.Apply(false);
            return texture;
        }

        private static void DetailTexture()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            var helper = TextureHelper();
            Texture2D main = helper.CreateMainTexture();
            Texture2D detail = helper.CreateDetailTexture(fade: false);
            detail.filterMode = FilterMode.Bilinear;
            var panels = new (string title, string detail, Material material)[]
            {
                ("Main texture", "_MainTex  (i.uv.xy)", UnlitTexture(main, Vector2.one)),
                ("Detail texture x 3", "gray 0.5 = no change", UnlitTexture(detail, Vector2.one * 3f)),
                ("Main x Detail x 2", "unity_ColorSpaceDouble (Gamma 2)", helper.CreateDetailMaterial(main, detail,
                    Color.white, Vector2.one, Vector2.one * 3f)),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var center = new Vector3((i - 1) * 2.75f, -0.1f, 0f);
                Shape(PrimitiveType.Quad, center, Vector3.zero, 2.45f, panels[i].material);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.65f, 0f)), panels[i].title, 18);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -1.6f, 0f)), panels[i].detail, 15);
                if (i < 2) ScreenLabel(Viewport(cam, center + new Vector3(1.375f, -0.1f, 0f)), i == 0 ? "x" : "=", 22);
            }

            Caption("RENDERING 03  |  A DETAIL TEXTURE ON TOP OF THE MAIN TEXTURE",
                "color = main * detail * unity_ColorSpaceDouble    (two UV pairs in one float4: xy and zw)");
            Footer("Darker than 0.5 darkens, brighter than 0.5 brightens, and 0.5 keeps the main color unchanged.");
        }

        // Shows mip levels 0 to 4 of a texture side by side, enlarged without filtering.
        private static void MipStrip(Texture2D source, float viewportY, string title, bool numbers)
        {
            var canvas = new GameObject("Mip strip", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 4;
            ScreenLabel(new Vector2(0.17f, viewportY), title, 16);
            for (int mip = 0; mip < 5; mip++)
            {
                int size = Mathf.Max(1, source.width >> mip);
                var level = new Texture2D(size, size, TextureFormat.RGBA32, false) { filterMode = FilterMode.Point };
                level.SetPixels32(source.GetPixels32(mip));
                level.Apply(false);
                var image = new GameObject($"Mip {mip}", typeof(RectTransform), typeof(RawImage));
                image.transform.SetParent(canvas.transform, false);
                image.GetComponent<RawImage>().texture = level;
                var rect = image.GetComponent<RectTransform>();
                var anchor = new Vector2(0.36f + mip * 0.12f, viewportY);
                rect.anchorMin = anchor;
                rect.anchorMax = anchor;
                rect.sizeDelta = new Vector2(64f, 64f);
                if (numbers) ScreenLabel(new Vector2(anchor.x, viewportY + 0.062f), $"mip {mip}", 14);
            }
        }

        private static void DetailFade()
        {
            var cam = SetupCamera(new Vector3(0f, 1.5f, -3.2f), new Vector3(0f, 0f, 9f), 3f);
            cam.orthographic = false;
            cam.fieldOfView = 52f;
            var helper = TextureHelper();
            Texture2D main = helper.CreateMainTexture();
            var panels = new (string title, bool fade, float x)[]
            {
                ("Mip maps kept sharp", false, -2.05f),
                ("Fade Out Mip Maps (to gray)", true, 2.05f),
            };
            foreach (var panel in panels)
            {
                Texture2D detail = helper.CreateDetailTexture(fade: panel.fade);
                detail.filterMode = FilterMode.Trilinear;
                detail.anisoLevel = 1;
                MipStrip(detail, panel.fade ? 0.665f : 0.77f, panel.fade ? "faded to gray" : "kept sharp", !panel.fade);
                var material = helper.CreateDetailMaterial(main, detail, Color.white, new Vector2(1.5f, 12f),
                    new Vector2(24f, 192f));
                var floor = GameObject.CreatePrimitive(PrimitiveType.Quad);
                Object.Destroy(floor.GetComponent<Collider>());
                floor.transform.SetPositionAndRotation(new Vector3(panel.x, 0f, 17.5f), Quaternion.Euler(90f, 0f, 0f));
                floor.transform.localScale = new Vector3(3.9f, 32f, 1f);
                floor.GetComponent<Renderer>().sharedMaterial = material;
                ScreenLabel(Viewport(cam, new Vector3(panel.x * 0.62f, 0f, 3.2f)), panel.title, 18);
            }

            Caption("FADE OUT MIP MAPS  |  THE SAME FLOOR SEEN FROM NEAR TO FAR",
                "Each smaller mip level is pulled toward gray 0.5, which the shader turns into 'no change'");
            Footer("Left: the detail pattern still shimmers far away. Right: it fades into the plain main texture.");
        }

        private static void TextureSplatting()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            var helper = TextureHelper();
            Texture2D splat = helper.CreateSplatMap();
            var tiles = new Texture2D[4];
            for (int i = 0; i < 4; i++) tiles[i] = helper.CreateTileTexture(i);
            var result = helper.CreateSplattingMaterial(splat, tiles, new Vector2(4f, 4f));

            var mapCenter = new Vector3(-2.15f, 0.55f, 0f);
            var resultCenter = new Vector3(2.15f, 0.55f, 0f);
            Shape(PrimitiveType.Quad, mapCenter, Vector3.zero, 2.9f, UnlitTexture(splat, Vector2.one));
            Shape(PrimitiveType.Quad, resultCenter, Vector3.zero, 2.9f, result);
            ScreenLabel(Viewport(cam, mapCenter + new Vector3(0f, 1.8f, 0f)), "Splat map (linear data, not tiled)", 17);
            ScreenLabel(Viewport(cam, resultCenter + new Vector3(0f, 1.8f, 0f)), "Result (textures tiled 4 x 4)", 17);
            ScreenLabel(Viewport(cam, new Vector3(0f, 0.55f, 0f)), "->", 24);

            string[] names = { "1: R", "2: G", "3: B", "4: 1-R-G-B" };
            for (int i = 0; i < 4; i++)
            {
                var center = new Vector3(-2.85f + i * 1.9f, -2.05f, 0f);
                Shape(PrimitiveType.Quad, center, Vector3.zero, 1.05f, UnlitTexture(tiles[i], Vector2.one));
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -0.78f, 0f)), names[i], 15);
            }

            Caption("TEXTURE SPLATTING  |  FOUR TEXTURES MIXED BY ONE SPLAT MAP",
                "color = t1 * r + t2 * g + t3 * b + t4 * (1 - r - g - b)");
            Footer("The weights always add up to 1, so the mix never gets brighter or darker than the four textures.");
        }

        private static void CombiningGameplay()
        {
            var scene = R03.Rendering03Scene.Create(R03.CombineMode.Detail);
            // The floor shows the splatted terrain, the sphere keeps the detail material.
            scene.FloorRenderer.sharedMaterial = scene.SplattingMaterial;
            scene.SphereRenderer.transform.localRotation = Quaternion.Euler(0f, 30f, 0f);

            Caption("RENDERING 03  |  COMBINING TEXTURES",
                "Floor: texture splatting with 4 textures    |    Sphere: main texture x detail texture");
            Footer("The finished Rendering03Scene. Switch Mode between Detail and Splatting in the Inspector.");
        }

        // ---- Lesson 04 ----------------------------------------------------------------

        private static R04.Rendering04Scene LightingHelper()
        {
            var host = new GameObject("Lighting helper");
            host.SetActive(false);
            return host.AddComponent<R04.Rendering04Scene>();
        }

        // Uses the screenshot light as the main light and points it from the upper left front.
        private static void MainLight(Vector3 euler)
        {
            var light = GameObject.Find("Screenshot Light").GetComponent<Light>();
            light.transform.rotation = Quaternion.Euler(euler);
            light.color = Color.white;
            light.intensity = 1f;
            RenderSettings.sun = light;
        }

        private static GameObject ScaledShape(PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            var shape = Shape(type, position, Vector3.zero, 1f, material);
            shape.transform.localScale = scale;
            return shape;
        }

        private static void Arrow(Vector3 start, Vector3 direction, Color color, float length)
        {
            Vector3 end = start + direction.normalized * length;
            Line(start, end, color, 0.06f);
            Dot(end, 0.09f, color);
        }

        private static void WorldNormals()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            MainLight(new Vector3(30f, -30f, 0f));
            var helper = LightingHelper();
            var normals = helper.CreateMaterial(R04.ShadingMode.Normals, Color.white, 0f, 0.5f, null);

            var sphereCenter = new Vector3(-3.1f, 0.35f, 0f);
            var ellipseCenter = new Vector3(1.35f, 0.35f, 0f);
            var scale = new Vector3(4.2f, 1.4f, 1.4f);
            ScaledShape(PrimitiveType.Sphere, sphereCenter, Vector3.one * 2f, normals);
            ScaledShape(PrimitiveType.Sphere, ellipseCenter, scale, normals);
            ScreenLabel(Viewport(cam, sphereCenter + new Vector3(0f, 1.6f, 0f)), "Sphere, scale (1, 1, 1)", 17);
            ScreenLabel(Viewport(cam, ellipseCenter + new Vector3(0f, 1.6f, 0f)), "Same sphere, scale (3, 1, 1)", 17);

            // On the outline of the ellipse: the correct normal (inverse transpose) and M * n.
            float a = scale.x * 0.5f, b = scale.y * 0.5f, t = 62f * Mathf.Deg2Rad;
            var point = ellipseCenter + new Vector3(a * Mathf.Cos(t), b * Mathf.Sin(t), -1f);
            var correct = new Vector3(Mathf.Cos(t) / a, Mathf.Sin(t) / b, 0f);
            var wrong = new Vector3(Mathf.Cos(t) * a, Mathf.Sin(t) * b, 0f);
            var tangent = new Vector3(-a * Mathf.Sin(t), b * Mathf.Cos(t), 0f).normalized;
            Line(point - tangent * 1.1f, point + tangent * 1.1f, Ghost, 0.035f);
            Arrow(point, correct, CorrectNormal, 1.25f);
            Arrow(point, wrong, WrongNormal, 1.25f);
            Dot(point, 0.08f, Color.white);
            ScreenLabel(Viewport(cam, point + correct.normalized * 1.25f + new Vector3(-0.2f, 0.35f, 0f)),
                "inverse transpose: 90 deg to the surface", 15);
            ScreenLabel(Viewport(cam, point + wrong.normalized * 1.25f + new Vector3(-0.15f, -0.5f, 0f)),
                "M * n: leans over", 15);
            ScreenLabel(Viewport(cam, new Vector3(0f, -2.15f, 0f)),
                "color = normal * 0.5 + 0.5    (red = x, green = y, blue = z)", 16);

            Caption("WORLD NORMALS  |  TransformObjectToWorldNormal + normalize",
                "Normals are multiplied by the inverse transpose of the model matrix, then renormalized per pixel");
            Footer("Stretching along X squashes the normals toward Y. Gray line: the surface, green: correct, red: wrong.");
        }

        private static void DiffuseVersusSpecular()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.4f);
            MainLight(new Vector3(32f, 28f, 0f));
            var helper = LightingHelper();
            var panels = new (string title, string detail, R04.ShadingMode mode)[]
            {
                ("Diffuse", "albedo * light * saturate(dot(N, L))", R04.ShadingMode.Diffuse),
                ("Blinn-Phong", "+ specular * pow(dot(N, H), 1 + s * 100)", R04.ShadingMode.BlinnPhong),
                ("PBR (URP BRDF)", "InitializeBRDFData + LightingPhysicallyBased", R04.ShadingMode.PBR),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var center = new Vector3((i - 1) * 2.8f, 0.1f, 0f);
                var material = helper.CreateMaterial(panels[i].mode, LessonAlbedo, 0.3f, 0.7f, null);
                ScaledShape(PrimitiveType.Sphere, center, Vector3.one * 2.3f, material);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.65f, 0f)), panels[i].title, 18);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -1.6f, 0f)), panels[i].detail, 14);
            }

            Caption("DIFFUSE, BLINN-PHONG AND PBR  |  ONE DIRECTIONAL LIGHT",
                "Metallic 0.3 (not used by Diffuse), Smoothness 0.7, albedo (0.95, 0.55, 0.3)");
            Footer("Diffuse ignores the viewer. The highlight appears where the half vector H lines up with the normal.");
        }

        private static void MetallicSmoothnessGrid()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.95f);
            MainLight(new Vector3(30f, 25f, 0f));
            var helper = LightingHelper();
            float[] metallic = { 0f, 0.5f, 1f };
            float[] smoothness = { 0.1f, 0.5f, 0.9f };
            for (int row = 0; row < 3; row++)
            {
                for (int column = 0; column < 3; column++)
                {
                    var center = new Vector3((column - 1) * 2.05f + 0.55f, (1 - row) * 1.95f - 0.5f, 0f);
                    var material = helper.CreateMaterial(R04.ShadingMode.PBR, LessonAlbedo, metallic[row],
                        smoothness[column], null);
                    ScaledShape(PrimitiveType.Sphere, center, Vector3.one * 1.6f, material);
                    if (row == 0)
                        ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.15f, 0f)), $"Smoothness {smoothness[column]}", 16);
                }
                ScreenLabel(Viewport(cam, new Vector3(-3.55f, (1 - row) * 1.95f - 0.5f, 0f)), $"Metallic {metallic[row]}", 16);
            }

            Caption("METALLIC x SMOOTHNESS  |  ENERGY CONSERVATION IN URP's BRDF",
                "diffuse = albedo * OneMinusReflectivityMetallic(m)    specular = lerp(kDielectricSpec, albedo, m)");
            Footer("Metals lose their diffuse color and reflect it instead. Smoother surfaces focus the same light into a smaller spot.");
        }

        private static void LightingGameplay()
        {
            var scene = R04.Rendering04Scene.Create(R04.ShadingMode.PBR, 0f, 0.75f);
            var metal = scene.CreateMaterial(R04.ShadingMode.PBR, new Color(0.95f, 0.78f, 0.45f, 1f), 0.7f, 0.45f, null);
            scene.CubeRenderer.sharedMaterial = metal;

            Caption("RENDERING 04  |  THE FIRST LIGHT",
                "One directional light, URP BRDF    |    spheres: metallic 0, cube: metallic 0.7");
            Footer("The finished Rendering04Scene. Change Shading Mode, Metallic, Smoothness and the light direction.");
        }
    }
}
