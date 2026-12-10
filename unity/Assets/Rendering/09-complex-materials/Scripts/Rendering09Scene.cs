// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.ComplexMaterials
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、金属の配線と光る部品が付いた「回路の球」と、
    // ひびの中が光る「溶岩の球」を描きます。どちらも1つのマテリアルの中で、場所ごとに金属度・なめらかさ・発光が変わります。
    public sealed class Rendering09Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/09 Complex Materials";
        public const int TextureSize = 128;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        static readonly int MetallicMapId = Shader.PropertyToID("_MetallicMap");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int EmissionMapId = Shader.PropertyToID("_EmissionMap");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int DetailTexId = Shader.PropertyToID("_DetailTex");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("Circuit")]
        // オフにすると、金属度の画像を外し、スライダーの値（Circuit Metallic）を使います。
        public bool useMetallicMap = true;
        [Range(0f, 1f)] public float circuitMetallic = 0f;
        public SmoothnessSource circuitSmoothness = SmoothnessSource.Metallic;
        [ColorUsage(false, true)] public Color circuitEmission = new Color(0.15f, 1.1f, 1.6f, 1f);

        [Header("Lava")]
        public SmoothnessSource lavaSmoothness = SmoothnessSource.Albedo;
        [ColorUsage(false, true)] public Color lavaEmission = new Color(2.4f, 0.7f, 0.1f, 1f);

        [Header("Emission")]
        // オフにすると、発光の画像を外し、発光の色が面全体に出ます。
        public bool useEmissionMap = true;

        [Header("Light and sky")]
        // 0 にして、光がなくても発光が残ることを確かめられます。
        [Range(0f, 2f)] public float lightIntensity = 1f;
        public Vector3 mainLightDirection = new Vector3(40f, -35f, 0f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        Texture2D flatNormalMap, neutralDetail;
        bool savedSettings;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflectionTexture;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Cubemap SkyCubemap { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer CircuitRenderer { get; private set; }
        public Renderer LavaRenderer { get; private set; }
        public Texture2D CircuitMetallicMap { get; private set; }
        public Texture2D CircuitEmissionMap { get; private set; }
        public Texture2D LavaEmissionMap { get; private set; }
        public IReadOnlyList<Material> Materials => materials;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && CircuitRenderer != null) ApplySettings();
        }

        public static Rendering09Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 09");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering09Scene>();
            scene.reflectionMode = mode;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (CircuitRenderer != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.9f, -5.4f);
            cameraObject.transform.localRotation = Quaternion.Euler(10f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 45f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.Soft;
            RenderSettings.sun = MainLight;

            // 金属は周りの景色を映してはじめて金属らしく見えるので、第8回の空の画像を映します。
            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));

            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.5f), new Vector3(90f, 0f, 0f),
                new Vector3(9f, 6f, 1f), CreateMaterial(new Color(0.5f, 0.5f, 0.53f), 0f, 0.35f));

            // 回路の球：緑の基板に金色の配線（金属）と、水色に光る部品です。
            var circuitAlbedo = Register(CreateCircuitAlbedo(TextureSize));
            CircuitMetallicMap = Register(CreateCircuitMetallic(TextureSize));
            CircuitEmissionMap = Register(CreateCircuitEmission(TextureSize));
            Material circuit = CreateMaterial(Color.white, 0f, 1f);
            circuit.SetTexture(MainTexId, circuitAlbedo);
            CircuitRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(-1.45f, 1.05f, 0.4f), new Vector3(0f, 200f, 0f),
                Vector3.one * 2.1f, circuit);

            // 溶岩の球：暗い岩のひびの中が、橙色に光ります。なめらかさは Albedo の A に入れてあります。
            var lavaAlbedo = Register(CreateLavaAlbedo(TextureSize));
            LavaEmissionMap = Register(CreateLavaEmission(TextureSize));
            Material lava = CreateMaterial(Color.white, 0f, 1f);
            lava.SetTexture(MainTexId, lavaAlbedo);
            LavaRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(1.45f, 1.05f, 0.4f), new Vector3(0f, 160f, 0f),
                Vector3.one * 2.1f, lava);

            ApplySettings();
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale, Material material)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            shapeRenderer.sharedMaterial = material;
            return shapeRenderer;
        }

        // 今の設定を、マテリアルのキーワードと値、光、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (CircuitRenderer == null) return;
            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);

            Material circuit = CircuitRenderer.sharedMaterial;
            SetMetallicMap(circuit, useMetallicMap ? CircuitMetallicMap : null);
            circuit.SetFloat(MetallicId, circuitMetallic);
            ComplexMaterialKeywords.SetSmoothnessSource(circuit, circuitSmoothness);
            SetEmission(circuit, useEmissionMap ? CircuitEmissionMap : null, circuitEmission);

            Material lava = LavaRenderer.sharedMaterial;
            ComplexMaterialKeywords.SetSmoothnessSource(lava, lavaSmoothness);
            SetEmission(lava, useEmissionMap ? LavaEmissionMap : null, lavaEmission);

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.97f, 0.92f, 1f);
            MainLight.intensity = lightIntensity;

            if (!savedSettings)
            {
                previousAmbientMode = RenderSettings.ambientMode;
                previousAmbientLight = RenderSettings.ambientLight;
                previousProbe = RenderSettings.ambientProbe;
                previousReflectionMode = RenderSettings.defaultReflectionMode;
                previousReflectionTexture = RenderSettings.customReflectionTexture;
                savedSettings = true;
            }
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.16f, 0.17f, 0.2f, 1f) * Mathf.Max(lightIntensity, 0.15f);
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = SkyCubemap;
        }

        // 金属度の画像を入れ、画像があるかどうかで _METALLIC_MAP を切り替えます。
        public static void SetMetallicMap(Material material, Texture map)
        {
            material.SetTexture(MetallicMapId, map);
            ComplexMaterialKeywords.SetKeyword(material, ComplexMaterialKeywords.MetallicMap, map != null);
        }

        // 発光の画像と色を入れ、画像があるかどうかで _EMISSION_MAP を切り替えます。
        public static void SetEmission(Material material, Texture map, Color color)
        {
            material.SetTexture(EmissionMapId, map);
            material.SetColor(EmissionColorId, color);
            ComplexMaterialKeywords.SetKeyword(material, ComplexMaterialKeywords.EmissionMap, map != null);
        }

        public static void SetReflectionMode(Material target, ReflectionMode mode)
        {
            target.SetFloat(ReflectionsId, (float)mode);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(ModeKeywords[i]);
                else target.DisableKeyword(ModeKeywords[i]);
            }
        }

        // 色と金属度となめらかさを決めたマテリアルを作ります。画像は白い地、平らな法線、灰色の細部です。
        // このコンポーネントが破棄するときに片付けます。
        public Material CreateMaterial(Color tint, float metallic, float smoothness)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            if (flatNormalMap == null) flatNormalMap = Register(CreateFlatNormalMap());
            if (neutralDetail == null) neutralDetail = Register(CreateNeutralDetail());
            var created = Register(new Material(found) { name = "Rendering 09 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            created.SetTexture(NormalMapId, flatNormalMap);
            created.SetTexture(DetailTexId, neutralDetail);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallic);
            created.SetFloat(SmoothnessId, smoothness);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        // 配線の模様です。32 画素ごとの区画に、横の線と縦の線を少しずつずらして引きます。
        public static bool IsTrace(int x, int y)
        {
            int cellX = x / 32, cellY = y / 32, u = x % 32, v = y % 32;
            bool horizontal = v >= 6 && v <= 9 && (cellX + cellY) % 3 != 0;
            bool vertical = u >= 20 && u <= 23 && (cellX + cellY) % 2 == 0;
            bool pad = u >= 17 && u <= 26 && v >= 3 && v <= 12 && (cellX * 2 + cellY) % 3 == 1;
            return horizontal || vertical || pad;
        }

        // 光る部品の場所です。
        public static bool IsLed(int x, int y)
        {
            int cellX = x / 32, cellY = y / 32, u = x % 32, v = y % 32;
            return u >= 4 && u <= 11 && v >= 20 && v <= 27 && (cellX * 3 + cellY) % 2 == 0;
        }

        static Texture2D NewTexture(int size, string textureName, bool linear) =>
            new Texture2D(size, size, TextureFormat.RGBA32, true, linear)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };

        static Texture2D Fill(Texture2D texture, Func<int, int, Color> color)
        {
            int size = texture.width;
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++) pixels[y * size + x] = color(x, y);
            }
            texture.SetPixels(pixels);
            texture.Apply(true);
            return texture;
        }

        // 回路の Albedo：緑の基板、金色の配線、白っぽい部品です。A は使いません（1）。
        public static Texture2D CreateCircuitAlbedo(int size) =>
            Fill(NewTexture(size, "Rendering 09 Circuit Albedo", false), (x, y) =>
                IsLed(x, y) ? new Color(0.85f, 0.95f, 1f, 1f)
                : IsTrace(x, y) ? new Color(1f, 0.78f, 0.36f, 1f)
                : new Color(0.08f, 0.36f, 0.2f, 1f));

        // 回路の金属度の画像：R は配線だけ 1（金属）、A はなめらかさ（配線 0.9、基板 0.35）です。
        // 色ではなくデータなので linear: true で作ります。G は第10回で遮蔽に使うので、ここでは 1 にします。
        public static Texture2D CreateCircuitMetallic(int size) =>
            Fill(NewTexture(size, "Rendering 09 Circuit Metallic", true), (x, y) =>
                IsTrace(x, y) ? new Color(1f, 1f, 0f, 0.9f) : new Color(0f, 1f, 0f, IsLed(x, y) ? 0.7f : 0.35f));

        // 回路の発光の画像：部品だけ白です。発光の色を掛けて使います。
        public static Texture2D CreateCircuitEmission(int size) =>
            Fill(NewTexture(size, "Rendering 09 Circuit Emission", false), (x, y) =>
                IsLed(x, y) ? Color.white : Color.black);

        // 溶岩のひびです。4 × 4 の区画にずらして置いた点のうち、近い2点までの距離の差が小さい所を境目にします。
        // 0 がひびの真ん中、1 がひびから離れた岩です。
        public static float LavaCrack(int x, int y, int size)
        {
            const int cells = 4;
            float cell = size / (float)cells;
            float px = x + 0.5f, py = y + 0.5f;
            float nearest = float.MaxValue, second = float.MaxValue;
            for (int cy = -1; cy <= cells; cy++)
            {
                for (int cx = -1; cx <= cells; cx++)
                {
                    int wx = (cx + cells) % cells, wy = (cy + cells) % cells;
                    float jx = Hash(wx, wy, 1) * 0.7f + 0.15f, jy = Hash(wx, wy, 2) * 0.7f + 0.15f;
                    float dx = (cx + jx) * cell - px, dy = (cy + jy) * cell - py;
                    float d = Mathf.Sqrt(dx * dx + dy * dy);
                    if (d < nearest)
                    {
                        second = nearest;
                        nearest = d;
                    }
                    else if (d < second)
                    {
                        second = d;
                    }
                }
            }
            return Mathf.Clamp01((second - nearest) / 5f);
        }

        static float Hash(int x, int y, int seed)
        {
            uint h = (uint)(x * 374761393 + y * 668265263 + seed * 2147483647);
            h = (h ^ (h >> 13)) * 1274126177u;
            return (h ^ (h >> 16)) / (float)uint.MaxValue;
        }

        // 溶岩の Albedo：暗い岩。A になめらかさ（ひびの中 0.85、岩 0.2）を入れます。
        public static Texture2D CreateLavaAlbedo(int size) =>
            Fill(NewTexture(size, "Rendering 09 Lava Albedo", false), (x, y) =>
            {
                float crack = LavaCrack(x, y, size);
                float rock = 0.16f + 0.06f * Hash(x / 4, y / 4, 3);
                Color color = Color.Lerp(new Color(0.06f, 0.03f, 0.02f), new Color(rock, rock * 0.8f, rock * 0.7f), crack);
                color.a = Mathf.Lerp(0.85f, 0.2f, crack);
                return color;
            });

        // 溶岩の発光の画像：ひびの真ん中ほど白く、岩は黒です。
        public static Texture2D CreateLavaEmission(int size) =>
            Fill(NewTexture(size, "Rendering 09 Lava Emission", false), (x, y) =>
            {
                float glow = 1f - Mathf.Clamp01(LavaCrack(x, y, size) * 1.6f);
                return new Color(glow, glow, glow, 1f);
            });

        // 平らな法線 (0, 0, 1) の法線マップです。A は 1 にします（第6回と同じ）。
        static Texture2D CreateFlatNormalMap()
        {
            var created = new Texture2D(4, 4, TextureFormat.RGBA32, false, true) { name = "Rendering 09 Flat Normals" };
            var pixels = new Color[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = new Color(0.5f, 0.5f, 1f, 1f);
            created.SetPixels(pixels);
            created.Apply(false);
            return created;
        }

        // 細部の色の画像を「変えない」にする灰色です。色の画像なので sRGB（linear: false）で作ります。
        // Linear では 128/255 が約 0.216 として読まれ、unity_ColorSpaceDouble（約 4.59）を掛けて約 1 になります。
        static Texture2D CreateNeutralDetail()
        {
            var created = new Texture2D(4, 4, TextureFormat.RGBA32, false, false) { name = "Rendering 09 Neutral Detail" };
            var pixels = new Color32[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = new Color32(128, 128, 128, 255);
            created.SetPixels32(pixels);
            created.Apply(false);
            return created;
        }

        // ---- 空の画像（第8回と同じ） ----------------------------------------------------------------------

        public static Vector3 CubemapDirection(CubemapFace face, int x, int y, int size)
        {
            float s = (x + 0.5f) / size * 2f - 1f;
            float t = (y + 0.5f) / size * 2f - 1f;
            switch (face)
            {
                case CubemapFace.PositiveX: return new Vector3(1f, -t, -s).normalized;
                case CubemapFace.NegativeX: return new Vector3(-1f, -t, s).normalized;
                case CubemapFace.PositiveY: return new Vector3(s, 1f, t).normalized;
                case CubemapFace.NegativeY: return new Vector3(s, -1f, -t).normalized;
                case CubemapFace.PositiveZ: return new Vector3(s, -t, 1f).normalized;
                default: return new Vector3(-s, -t, -1f).normalized;
            }
        }

        public static Color SkyColor(Vector3 direction, Color top, Color horizon, Color ground)
        {
            if (direction.y >= 0f) return Color.Lerp(horizon, top, Mathf.Sqrt(direction.y));
            return Color.Lerp(horizon, ground, Mathf.Clamp01(-direction.y * 4f));
        }

        public static Cubemap CreateSkyCubemap(int size, Color top, Color horizon, Color ground)
        {
            var created = new Cubemap(size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 09 Sky",
                filterMode = FilterMode.Trilinear,
                wrapMode = TextureWrapMode.Clamp,
            };
            var pixels = new Color[size * size];
            for (int face = 0; face < 6; face++)
            {
                for (int y = 0; y < size; y++)
                {
                    for (int x = 0; x < size; x++)
                    {
                        pixels[y * size + x] = SkyColor(CubemapDirection((CubemapFace)face, x, y, size), top, horizon, ground);
                    }
                }
                created.SetPixels(pixels, (CubemapFace)face);
            }
            created.Apply(true);
            return created;
        }

        static void DestroyResource(Object target)
        {
            if (target == null) return;
            if (Application.isPlaying) Destroy(target);
            else DestroyImmediate(target);
        }

        void OnDestroy()
        {
            if (RenderSettings.sun == MainLight) RenderSettings.sun = null;
            if (savedSettings)
            {
                RenderSettings.ambientMode = previousAmbientMode;
                RenderSettings.ambientLight = previousAmbientLight;
                RenderSettings.ambientProbe = previousProbe;
                RenderSettings.defaultReflectionMode = previousReflectionMode;
                RenderSettings.customReflectionTexture = previousReflectionTexture;
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
            materials.Clear();
        }
    }
}
