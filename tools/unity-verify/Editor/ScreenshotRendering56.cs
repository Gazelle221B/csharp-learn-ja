using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.UI;
using R05 = CSharpLearn.Rendering.MultipleLights;
using R06 = CSharpLearn.Rendering.Bumpiness;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 05 (multiple lights) and 06 (bumpiness).
    internal static partial class ScreenshotRendering
    {
        private static readonly Color TangentColor = new Color32(255, 110, 100, 255);
        private static readonly Color BinormalColor = new Color32(110, 225, 130, 255);
        private static readonly Color NormalColor = new Color32(110, 170, 255, 255);

        // ---- Lesson 05 ----------------------------------------------------------------

        private static R05.Rendering05Scene MultiLightHelper()
        {
            var host = new GameObject("Multiple lights helper");
            host.SetActive(false);
            return host.AddComponent<R05.Rendering05Scene>();
        }

        // Draws a circle on the floor (y = 0.02) as a dashed ring of short lines.
        private static void FloorCircle(Vector3 center, float radius, Color color)
        {
            const int segments = 48;
            for (int i = 0; i < segments; i += 2)
            {
                float a = i * Mathf.PI * 2f / segments, b = (i + 1) * Mathf.PI * 2f / segments;
                Line(center + new Vector3(Mathf.Cos(a) * radius, 0.02f, Mathf.Sin(a) * radius),
                    center + new Vector3(Mathf.Cos(b) * radius, 0.02f, Mathf.Sin(b) * radius), color, 0.035f);
            }
        }

        private static void TextureInset(Texture texture, Vector2 viewport, float size, string title)
        {
            var canvas = new GameObject("Texture inset", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 4;
            var image = new GameObject("Inset", typeof(RectTransform), typeof(RawImage));
            image.transform.SetParent(canvas.transform, false);
            image.GetComponent<RawImage>().texture = texture;
            var rect = image.GetComponent<RectTransform>();
            rect.anchorMin = viewport;
            rect.anchorMax = viewport;
            rect.sizeDelta = new Vector2(size, size);
            ScreenLabel(viewport + new Vector2(0f, size / 840f * 0.5f + 0.03f), title, 15);
        }

        private static void PointAndSpot()
        {
            var scene = R05.Rendering05Scene.Create(R05.LightDebug.AdditionalOnly);
            scene.enableMainLight = false;
            scene.enableSpotCookie = false;
            scene.ApplySettings();
            Camera cam = scene.ViewCamera;

            Vector3 point = scene.PointLight.transform.position;
            float reach = Mathf.Sqrt(scene.pointLightRange * scene.pointLightRange - point.y * point.y);
            FloorCircle(new Vector3(point.x, 0f, point.z), reach, Accent);
            Dot(point, 0.09f, Color.white);
            ScreenLabel(Viewport(cam, point + new Vector3(-0.2f, 0.75f, 0f)), "Point light: range 4", 16);
            ScreenLabel(new Vector2(0.5f, 0.16f), "Orange dashes: the point light ends at its range", 15);

            Vector3 spot = scene.Spotlight.transform.position;
            Dot(spot, 0.09f, Color.white);
            Vector3 aim = spot + scene.Spotlight.transform.forward * (spot.y / -scene.Spotlight.transform.forward.y);
            Line(spot, aim, Ghost, 0.03f);
            ScreenLabel(Viewport(cam, spot + new Vector3(0f, 0.45f, 0f)), "Spotlight: cone 55 deg", 16);

            Caption("POINT AND SPOT LIGHTS  |  ADDITIONAL LIGHTS IN ONE URP PASS",
                "attenuation = 1 / d^2 * (1 - (d^2 / range^2)^2)^2    spot: fades between the inner and outer cone");
            Footer("Light Debug = AdditionalOnly: the directional light and the ambient light are switched off.");
        }

        private static void LightCookies()
        {
            var scene = R05.Rendering05Scene.Create(R05.LightDebug.AdditionalOnly);
            scene.enableMainLight = false;
            scene.enablePointLight = false;
            scene.spotlightColor = new Color(1f, 0.95f, 0.85f, 1f);
            scene.ApplySettings();
            Camera cam = scene.ViewCamera;
            scene.SphereRenderers[1].gameObject.SetActive(false);

            // A second spotlight without a cookie, mirrored to the left.
            var plain = new GameObject("Plain spotlight", typeof(Light)).GetComponent<Light>();
            plain.type = LightType.Spot;
            plain.shadows = LightShadows.None;
            plain.transform.SetPositionAndRotation(new Vector3(-2.1f, 3.6f, -0.6f), Quaternion.Euler(80f, 10f, 0f));
            plain.spotAngle = scene.spotAngle;
            plain.innerSpotAngle = scene.spotAngle * 0.7f;
            plain.range = 9f;
            plain.intensity = scene.spotlightIntensity;
            plain.color = scene.spotlightColor;

            ScreenLabel(Viewport(cam, new Vector3(-2.1f, 2.6f, 0f)), "No cookie", 18);
            ScreenLabel(Viewport(cam, new Vector3(2.1f, 2.6f, 0f)), "Ring cookie (Light.cookie)", 18);
            TextureInset(scene.SpotCookie, new Vector2(0.5f, 0.62f), 120f, "cookie texture");

            Caption("LIGHT COOKIES  |  A TEXTURE PROJECTED THROUGH THE SPOT CONE",
                "light.color *= SampleAdditionalLightCookie(index, positionWS)    (keyword _LIGHT_COOKIES)");
            Footer("The cookie's dark center blocks the light; its edge lines up with the outer cone angle.");
        }

        private static void VertexAndSh()
        {
            var cam = SetupCamera(new Vector3(0f, 5f, -8f), new Vector3(0f, 0.25f, 0f), 4.1f);
            GameObject.Find("Screenshot Light").GetComponent<Light>().enabled = false;
            RenderSettings.sun = null;
            var helper = MultiLightHelper();
            helper.ApplyAmbient(new Color(0.25f, 0.45f, 1f), new Color(0.05f, 0.05f, 0.06f), new Color(1f, 0.45f, 0.15f));
            var panels = new (string title, string detail, R05.LightDebug mode, bool light)[]
            {
                ("Per-pixel", "AdditionalOnly", R05.LightDebug.AdditionalOnly, true),
                ("Per-vertex", "VertexOnly (Lambert per vertex)", R05.LightDebug.VertexOnly, true),
                ("Spherical harmonics", "IndirectSH: sky above, ground below", R05.LightDebug.IndirectSH, false),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var center = new Vector3((i - 1) * 3.1f, 0f, 0f);
                var material = helper.CreateMaterial(panels[i].mode, new Color(0.95f, 0.93f, 0.9f), 0f, 0.3f);
                material.SetTexture("_MainTex", Texture2D.whiteTexture);
                Shape(PrimitiveType.Sphere, center + new Vector3(0f, 0.85f, 0.2f), Vector3.zero, 1.5f, material);
                var floor = Shape(PrimitiveType.Quad, center, new Vector3(90f, 0f, 0f), 2.8f, material);
                floor.name = "Panel floor";
                if (panels[i].light)
                {
                    var light = new GameObject("Panel point light", typeof(Light)).GetComponent<Light>();
                    light.type = LightType.Point;
                    light.shadows = LightShadows.None;
                    light.transform.position = center + new Vector3(-0.35f, 0.45f, -0.85f);
                    light.range = 1.9f;
                    light.intensity = 2.2f;
                    light.color = new Color(1f, 0.7f, 0.35f);
                    Dot(light.transform.position, 0.06f, Color.white);
                }
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 2.3f, 0.4f)), panels[i].title, 18);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -0.2f, -1.9f)), panels[i].detail, 14);
            }

            Caption("PIXEL LIGHTS, VERTEX LIGHTS AND SPHERICAL HARMONICS",
                "vertex: one value per vertex, blended inside each triangle    SH: 9 coefficients (L0 + 3 x L1 + 5 x L2)");
            Footer("The 4-vertex floor misses the light completely per vertex. SH lights every direction without any light object.");
        }

        private static void MultipleLightsGameplay()
        {
            R05.Rendering05Scene.Create(R05.LightDebug.Full);
            Caption("RENDERING 05  |  MULTIPLE LIGHTS",
                "Directional + point (orange) + spotlight with a ring cookie (blue) + trilight ambient (SH)");
            Footer("The finished Rendering05Scene. Switch Light Debug to see each kind of light on its own.");
        }

        // ---- Lesson 06 ----------------------------------------------------------------

        // Builds the lesson's textures and material without showing its own camera and objects.
        private static R06.Rendering06Scene BumpHelper()
        {
            var host = new GameObject("Bumpiness helper");
            host.SetActive(false);
            var helper = host.AddComponent<R06.Rendering06Scene>();
            helper.Build();
            return helper;
        }

        private static Material BumpMaterial(R06.Rendering06Scene helper, R06.BumpMode mode, float bump, float detail)
        {
            var material = new Material(helper.SurfaceMaterial);
            R06.Rendering06Scene.SetBumpMode(material, mode);
            material.SetFloat("_BumpScale", bump);
            material.SetFloat("_DetailBumpScale", detail);
            material.SetTextureScale("_DetailTex", Vector2.one * 4f);
            return material;
        }

        private static void HeightVersusNormal()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.8f);
            MainLight(new Vector3(25f, 40f, 0f));
            var helper = BumpHelper();
            RenderSettings.sun = GameObject.Find("Screenshot Light").GetComponent<Light>();
            Shape(PrimitiveType.Quad, new Vector3(-3.5f, 0.2f, 0f), Vector3.zero, 1.9f, UnlitTexture(helper.HeightMap, Vector2.one));
            Shape(PrimitiveType.Sphere, new Vector3(-1.2f, 0.2f, 0f), new Vector3(0f, 20f, 0f), 2.1f,
                BumpMaterial(helper, R06.BumpMode.HeightMap, 1f, 0f));
            Shape(PrimitiveType.Sphere, new Vector3(1.2f, 0.2f, 0f), new Vector3(0f, 20f, 0f), 2.1f,
                BumpMaterial(helper, R06.BumpMode.NormalMap, 1f, 0f));
            Shape(PrimitiveType.Quad, new Vector3(3.5f, 0.2f, 0f), Vector3.zero, 1.9f, UnlitTexture(helper.NormalMap, Vector2.one));
            ScreenLabel(Viewport(cam, new Vector3(-3.5f, 1.55f, 0f)), "Height map", 16);
            ScreenLabel(Viewport(cam, new Vector3(-1.2f, 1.6f, 0f)), "HeightMap mode", 16);
            ScreenLabel(Viewport(cam, new Vector3(1.2f, 1.6f, 0f)), "NormalMap mode", 16);
            ScreenLabel(Viewport(cam, new Vector3(3.5f, 1.55f, 0f)), "Normal map (RGB)", 16);
            ScreenLabel(Viewport(cam, new Vector3(-3.5f, -1.15f, 0f)), "white = high", 14);
            ScreenLabel(Viewport(cam, new Vector3(-1.2f, -1.25f, 0f)), "4 reads per pixel", 14);
            ScreenLabel(Viewport(cam, new Vector3(1.2f, -1.25f, 0f)), "1 read per pixel", 14);
            ScreenLabel(Viewport(cam, new Vector3(3.5f, -1.15f, 0f)), "n * 0.5 + 0.5, A = 1", 14);

            Caption("HEIGHT MAP VS NORMAL MAP  |  THE SAME BEVELED TILES",
                "central differences: n = (h(u-) - h(u+), h(v-) - h(v+), 1)    UnpackNormalScale(tex, _BumpScale)");
            Footer("The normal map stores the slopes the height shader computes, so both spheres light up the same way.");
        }

        private static void DetailWhiteout()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.9f);
            MainLight(new Vector3(22f, 45f, 0f));
            var helper = BumpHelper();
            RenderSettings.sun = GameObject.Find("Screenshot Light").GetComponent<Light>();
            var panels = new (string title, string detail, Material material)[]
            {
                ("Main normals", "_DetailBumpScale = 0", BumpMaterial(helper, R06.BumpMode.DetailNormal, 1f, 0f)),
                ("Main + detail", "whiteout blend", BumpMaterial(helper, R06.BumpMode.DetailNormal, 1f, 0.8f)),
                ("Strong detail", "_DetailBumpScale = 2", BumpMaterial(helper, R06.BumpMode.DetailNormal, 1f, 2f)),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var center = new Vector3((i - 1) * 2.9f, 0.15f, 0f);
                Shape(PrimitiveType.Sphere, center, new Vector3(0f, 25f, 0f), 2.3f, panels[i].material);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, 1.6f, 0f)), panels[i].title, 17);
                ScreenLabel(Viewport(cam, center + new Vector3(0f, -1.6f, 0f)), panels[i].detail, 14);
            }
            TextureInset(helper.DetailNormalMap, new Vector2(0.5f, 0.15f), 80f, "detail normals");

            Caption("DETAIL NORMALS  |  WHITEOUT BLENDING",
                "n = normalize(main.xy + detail.xy, main.z * detail.z)    (slopes add, the steep bevels survive)");
            Footer("Averaging the two normals would halve both slopes. Whiteout keeps the tile bevels and adds the small dots.");
        }

        private static void TangentSpace()
        {
            var cam = SetupCamera(new Vector3(0f, 0f, -10f), Vector3.zero, 3.2f);
            MainLight(new Vector3(25f, 35f, 0f));
            var helper = BumpHelper();
            RenderSettings.sun = GameObject.Find("Screenshot Light").GetComponent<Light>();
            var shapes = new (string title, Vector3 position, Vector3 scale)[]
            {
                ("Scale (1, 1, 1)", new Vector3(-1.9f, 0f, 0f), Vector3.one * 2.4f),
                ("Scale (-1, 1, 1): mirrored", new Vector3(1.9f, 0f, 0f), new Vector3(-2.4f, 2.4f, 2.4f)),
            };
            foreach (var (title, position, scale) in shapes)
            {
                var sphere = Shape(PrimitiveType.Sphere, position, new Vector3(0f, 30f, 0f), 1f,
                    BumpMaterial(helper, R06.BumpMode.NormalMap, 1f, 0f));
                sphere.transform.localScale = scale;
                Mesh mesh = sphere.GetComponent<MeshFilter>().sharedMesh;
                Vector3[] vertices = mesh.vertices, normals = mesh.normals;
                Vector4[] tangents = mesh.tangents;
                float sign = R06.TangentSpaceVisualizer.OddNegativeScale(sphere.transform);
                for (int i = 0; i < vertices.Length; i += 23)
                {
                    var frame = R06.TangentSpaceVisualizer.ComputeTangentFrame(normals[i], tangents[i],
                        sphere.transform.localToWorldMatrix, sign);
                    if (frame.Normal.z > -0.45f) continue;
                    Vector3 p = sphere.transform.TransformPoint(vertices[i]) + frame.Normal * 0.03f;
                    Line(p, p + frame.Tangent * 0.38f, TangentColor, 0.035f);
                    Line(p, p + frame.Binormal * 0.38f, BinormalColor, 0.035f);
                    Line(p, p + frame.Normal * 0.3f, NormalColor, 0.035f);
                }
                ScreenLabel(Viewport(cam, position + new Vector3(0f, 1.7f, 0f)), title, 17);
            }
            ScreenLabel(Viewport(cam, new Vector3(0f, -2.05f, 0f)),
                "red T = tangent (U)    green B = cross(N, T) * tangent.w * GetOddNegativeScale()    blue N = normal", 14);

            Caption("TANGENT SPACE  |  (T, B, N) AT EACH VERTEX",
                "world normal = n.x * T + n.y * B + n.z * N    (B is computed per fragment: BINORMAL_PER_FRAGMENT)");
            Footer("On the mirrored sphere T flips with X, but B still points along V, so the tiles keep their light side.");
        }

        private static void BumpinessGameplay()
        {
            R06.Rendering06Scene.Create(R06.BumpMode.DetailNormal);
            Caption("RENDERING 06  |  BUMPINESS",
                "Normal map + detail normal map (whiteout) on a sphere, a board and a mirrored sphere");
            Footer("The finished Rendering06Scene. Switch Bump Mode between NormalMap, HeightMap, DetailNormal and Flat.");
        }
    }
}
