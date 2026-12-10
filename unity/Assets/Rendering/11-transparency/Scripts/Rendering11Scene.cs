// Adapted from Jasper Flick, Catlike Coding Rendering 11. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Transparency
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、縞模様の壁の前に、まだら模様の球を4つ並べます。
    // 左から Opaque（不透明）、Cutout（切り抜き）、Fade（全体を薄く）、Transparent（反射を残す）です。
    public sealed class Rendering11Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/11 Transparency";
        public const int TextureSize = 128;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int CutoffId = Shader.PropertyToID("_Cutoff");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("Spheres")]
        // α がこれより小さい所を切り抜きます（Cutout の球だけに効きます）。
        [Range(0f, 1f)] public float alphaCutoff = 0.5f;
        // 色の A です。画像の A に掛けます。
        [Range(0f, 1f)] public float tintAlpha = 1f;
        [Range(0f, 1f)] public float metallic = 0f;
        [Range(0f, 1f)] public float smoothness = 0.9f;
        // Fade と Transparent の球に影を落とさせます。この回の影は α を見ないので、真っ黒な影になります（第12回で直します）。
        public bool transparentShadows = false;

        [Header("Light and sky")]
        [Range(0f, 2f)] public float lightIntensity = 1.1f;
        public Vector3 mainLightDirection = new Vector3(40f, -30f, 0f);
        public Color ambientColor = new Color(0.3f, 0.32f, 0.37f, 1f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        readonly Renderer[] spheres = new Renderer[4];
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
        public Renderer WallRenderer { get; private set; }
        // まだら模様の色の画像です。A が不透明さ（α）です。
        public Texture2D SpotTexture { get; private set; }
        // RenderingMode の番号の順に並んだ球です。
        public IReadOnlyList<Renderer> Spheres => spheres;
        public IReadOnlyList<Material> Materials => materials;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && FloorRenderer != null) ApplySettings();
        }

        public static Rendering11Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 11");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering11Scene>();
            scene.reflectionMode = mode;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (FloorRenderer != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 2.9f, -7.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(13f, 0f, 0f);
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

            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));
            SpotTexture = Register(CreateSpotTexture(TextureSize));

            Material floor = CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture(MainTexId, Register(CreateChecker(TextureSize)));
            floor.SetTextureScale(MainTexId, new Vector2(5f, 3.5f));
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.5f), new Vector3(90f, 0f, 0f),
                new Vector3(10f, 7f, 1f), floor);

            Material wall = CreateMaterial(Color.white, 0f, 0.3f);
            wall.SetTexture(MainTexId, Register(CreateStripes(TextureSize)));
            wall.SetTextureScale(MainTexId, new Vector2(3f, 1f));
            WallRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 1.75f, 2.4f), Vector3.zero,
                new Vector3(10f, 3.5f, 1f), wall);

            for (int i = 0; i < spheres.Length; i++)
            {
                Material sphere = CreateMaterial(new Color(0.55f, 0.85f, 0.95f, 1f), metallic, smoothness);
                sphere.SetTexture(MainTexId, SpotTexture);
                sphere.SetTextureScale(MainTexId, new Vector2(2f, 1f));
                TransparencyKeywords.SetRenderingMode(sphere, (RenderingMode)i);
                spheres[i] = CreateShape(PrimitiveType.Sphere, new Vector3(-2.7f + 1.8f * i, 0.85f, 0f), new Vector3(0f, 30f, 0f),
                    Vector3.one * 1.55f, sphere);
            }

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

        // 今の設定を、球のマテリアル、光、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (FloorRenderer == null) return;
            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);
            for (int i = 0; i < spheres.Length; i++)
            {
                Material material = spheres[i].sharedMaterial;
                Color tint = material.GetColor(TintId);
                tint.a = tintAlpha;
                material.SetColor(TintId, tint);
                material.SetFloat(CutoffId, alphaCutoff);
                material.SetFloat(MetallicId, metallic);
                material.SetFloat(SmoothnessId, smoothness);
                bool transparent = i >= (int)RenderingMode.Fade;
                spheres[i].shadowCastingMode = !transparent || transparentShadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            }

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.96f, 0.9f, 1f);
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
            RenderSettings.ambientLight = ambientColor;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = SkyCubemap;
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

        // 色と金属度となめらかさだけを決めた、不透明（Opaque）のマテリアルを作ります。画像のキーワードは全部オフです。
        // このコンポーネントが破棄するときに片付けます。
        public Material CreateMaterial(Color tint, float metallicValue, float smoothnessValue)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = "Rendering 11 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in TransparencyKeywords.TextureKeywords) created.SetTexture(property, null);
            TransparencyKeywords.SyncTextureKeywords(created);
            TransparencyKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        static float Hash(int x, int y, int seed)
        {
            uint h = (uint)(x * 374761393 + y * 668265263 + seed * 2147483647);
            h = (h ^ (h >> 13)) * 1274126177u;
            return (h ^ (h >> 16)) / (float)uint.MaxValue;
        }

        // 格子の点ごとに乱数を置き、その間をなめらかにつないだ模様です。period ごとにくり返すので、画像の端がつながります。
        public static float ValueNoise(float x, float y, int period, int seed)
        {
            int x0 = Mathf.FloorToInt(x), y0 = Mathf.FloorToInt(y);
            float tx = Mathf.SmoothStep(0f, 1f, x - x0), ty = Mathf.SmoothStep(0f, 1f, y - y0);
            int Wrap(int v) => ((v % period) + period) % period;
            float a = Hash(Wrap(x0), Wrap(y0), seed), b = Hash(Wrap(x0 + 1), Wrap(y0), seed);
            float c = Hash(Wrap(x0), Wrap(y0 + 1), seed), d = Hash(Wrap(x0 + 1), Wrap(y0 + 1), seed);
            return Mathf.Lerp(Mathf.Lerp(a, b, tx), Mathf.Lerp(c, d, tx), ty);
        }

        // まだら模様の α：0〜1 の模様の差を広げて、はっきり透ける所と、ほぼ不透明な所を作ります。
        public static float SpotAlpha(int x, int y, int size)
        {
            float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
            float n = 0.65f * ValueNoise(u * 4f, v * 4f, 4, 3) + 0.35f * ValueNoise(u * 8f, v * 8f, 8, 9);
            return Mathf.Clamp01((n - 0.5f) * 2.6f + 0.5f);
        }

        static Texture2D NewTexture(int size, string textureName) =>
            new Texture2D(size, size, TextureFormat.RGBA32, true, false)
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

        // 白い地に、A だけがまだら模様の画像です。色は球の Tint で付けます。
        public static Texture2D CreateSpotTexture(int size) =>
            Fill(NewTexture(size, "Rendering 11 Spots"), (x, y) => new Color(1f, 1f, 1f, SpotAlpha(x, y, size)));

        // 床の市松模様です。
        public static Texture2D CreateChecker(int size) =>
            Fill(NewTexture(size, "Rendering 11 Checker"), (x, y) =>
                ((x / (size / 2)) + (y / (size / 2))) % 2 == 0 ? new Color(0.62f, 0.62f, 0.64f) : new Color(0.42f, 0.42f, 0.45f));

        // 壁の縦縞です。赤・黄・緑・紫の4色をくり返し、球の向こうが透けて見えるかを分かりやすくします。
        public static Texture2D CreateStripes(int size) =>
            Fill(NewTexture(size, "Rendering 11 Stripes"), (x, y) =>
            {
                Color[] colors =
                {
                    new Color(0.85f, 0.25f, 0.22f), new Color(0.95f, 0.8f, 0.25f),
                    new Color(0.3f, 0.7f, 0.35f), new Color(0.5f, 0.35f, 0.8f),
                };
                return colors[x * 4 / size];
            });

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
                name = "Rendering 11 Sky",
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
