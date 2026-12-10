// Adapted from Jasper Flick, Catlike Coding Rendering 14. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Fog
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、奥へ続く床の両側に球と箱を並べ、霧を掛けます。
    // 手前にはガラスの球を1つ置きます。霧の式と濃さは、このコンポーネントの欄から Lighting ウィンドウの Fog へ書き込みます。
    // 破棄するときは、霧の設定を元に戻します。
    public sealed class Rendering14Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/14 Fog";
        public const string FogDistanceKeyword = "_FOG_DISTANCE";
        public const int TextureSize = 128;
        public const int Rows = 9;
        public const float RowSpacing = 4f;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");
        static readonly int FogDistanceId = Shader.PropertyToID("_FogDistance");

        static readonly Color[] RowColors =
        {
            new Color(0.9f, 0.4f, 0.3f), new Color(0.95f, 0.8f, 0.35f), new Color(0.4f, 0.8f, 0.5f),
            new Color(0.4f, 0.6f, 0.95f), new Color(0.75f, 0.5f, 0.9f),
        };

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("Fog")]
        public bool fog = true;
        public FogMode fogMode = FogMode.ExponentialSquared;
        public Color fogColor = new Color(0.62f, 0.68f, 0.76f, 1f);
        [Range(0f, 0.3f)] public float fogDensity = 0.05f;
        public float fogStart = 2f;
        public float fogEnd = 34f;
        // オンなら、全部のマテリアルで霧の濃さを距離で決めます（_FOG_DISTANCE）。オフなら深度です。
        public bool fogByDistance;

        [Header("Light and sky")]
        [Range(0f, 2f)] public float lightIntensity = 1.1f;
        public Vector3 mainLightDirection = new Vector3(40f, 30f, 0f);
        public Color ambientColor = new Color(0.3f, 0.32f, 0.37f, 1f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        [Header("Glass sphere")]
        [Range(0f, 1f)] public float glassAlpha = 0.3f;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        readonly List<Renderer> objects = new List<Renderer>();
        bool savedSettings;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflectionTexture;
        bool previousFog;
        FogMode previousFogMode;
        Color previousFogColor;
        float previousFogDensity;
        float previousFogStart;
        float previousFogEnd;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Cubemap SkyCubemap { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer GlassRenderer { get; private set; }
        // 床の両側に、手前から奥へ並べた物です（左右の順に、1列に2つずつ）。
        public IReadOnlyList<Renderer> Objects => objects;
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

        public static Rendering14Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 14");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering14Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 2.2f, -3f);
            cameraObject.transform.localRotation = Quaternion.Euler(10f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 55f;
            ViewCamera.farClipPlane = 80f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.Soft;
            RenderSettings.sun = MainLight;

            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));

            Material floor = CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture(MainTexId, Register(CreateChecker(TextureSize)));
            floor.SetTextureScale(MainTexId, new Vector2(4f, 24f));
            float length = Rows * RowSpacing + 8f;
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, length * 0.5f - 4f), new Vector3(90f, 0f, 0f),
                new Vector3(10f, length, 1f), floor);

            for (int row = 0; row < Rows; row++)
            {
                Color color = RowColors[row % RowColors.Length];
                for (int side = 0; side < 2; side++)
                {
                    bool sphere = (row + side) % 2 == 0;
                    Material material = CreateMaterial(color, side == 0 ? 0f : 1f, 0.6f);
                    float size = sphere ? 1.4f : 1.1f;
                    objects.Add(CreateShape(sphere ? PrimitiveType.Sphere : PrimitiveType.Cube,
                        new Vector3(side == 0 ? -2.4f : 2.4f, size * 0.5f, 2f + row * RowSpacing),
                        new Vector3(0f, 30f * row, 0f), Vector3.one * size, material));
                }
            }

            // ガラスの球は透明なので、Deferred でも Forward で描かれ、自分のシェーダーで霧を掛けます。
            Material glass = CreateMaterial(new Color(0.75f, 0.92f, 1f, 1f), 0f, 0.95f);
            FogKeywords.SetRenderingMode(glass, RenderingMode.Transparent);
            GlassRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.8f, 3f), Vector3.zero, Vector3.one * 1.4f, glass);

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

        // 今の設定を、霧（RenderSettings）、マテリアル、光、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (FloorRenderer == null) return;
            if (!savedSettings)
            {
                previousAmbientMode = RenderSettings.ambientMode;
                previousAmbientLight = RenderSettings.ambientLight;
                previousProbe = RenderSettings.ambientProbe;
                previousReflectionMode = RenderSettings.defaultReflectionMode;
                previousReflectionTexture = RenderSettings.customReflectionTexture;
                previousFog = RenderSettings.fog;
                previousFogMode = RenderSettings.fogMode;
                previousFogColor = RenderSettings.fogColor;
                previousFogDensity = RenderSettings.fogDensity;
                previousFogStart = RenderSettings.fogStartDistance;
                previousFogEnd = RenderSettings.fogEndDistance;
                savedSettings = true;
            }

            // Lighting ウィンドウの Environment にある Fog の欄と同じ値です。
            RenderSettings.fog = fog;
            RenderSettings.fogMode = fogMode;
            RenderSettings.fogColor = fogColor;
            RenderSettings.fogDensity = fogDensity;
            RenderSettings.fogStartDistance = fogStart;
            RenderSettings.fogEndDistance = fogEnd;
            // 霧の中では、背景も霧の色にしておくと、遠くの物が背景に溶け込みます。
            ViewCamera.backgroundColor = fog ? fogColor : new Color32(26, 36, 51, 255);

            foreach (Material material in materials)
            {
                SetReflectionMode(material, reflectionMode);
                SetFogByDistance(material, fogByDistance);
            }
            Material glass = GlassRenderer.sharedMaterial;
            Color tint = glass.GetColor(TintId);
            tint.a = glassAlpha;
            glass.SetColor(TintId, tint);

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.96f, 0.9f, 1f);
            MainLight.intensity = lightIntensity;

            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = ambientColor;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = SkyCubemap;
        }

        // 霧の濃さを距離で決める（true）か、深度で決める（false）かを、マテリアルのキーワードで切り替えます。
        public static void SetFogByDistance(Material material, bool byDistance)
        {
            material.SetFloat(FogDistanceId, byDistance ? 1f : 0f);
            FogKeywords.SetKeyword(material, FogDistanceKeyword, byDistance);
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
            var created = Register(new Material(found) { name = "Rendering 14 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in FogKeywords.TextureKeywords) created.SetTexture(property, null);
            FogKeywords.SyncTextureKeywords(created);
            FogKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            SetFogByDistance(created, fogByDistance);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        // 床の明るい市松模様です。
        public static Texture2D CreateChecker(int size)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, false)
            {
                name = "Rendering 14 Checker",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    pixels[y * size + x] = ((x / (size / 2)) + (y / (size / 2))) % 2 == 0
                        ? new Color(0.8f, 0.8f, 0.82f) : new Color(0.55f, 0.55f, 0.6f);
                }
            }
            texture.SetPixels(pixels);
            texture.Apply(true);
            return texture;
        }

        // ---- 霧の式（図とテストが、シェーダーと同じ式を使えるようにします） ---------------------------------

        // 霧の中で、物の色が残る割合（0〜1）です。1 − この値が、霧の色の割合です。
        // z はカメラの Near からの遠さ（深度か距離）です。
        // URP の Exponential は、濃さに √ln2（約 0.83）が掛かった形になります（unity_FogParams.x = 濃さ ÷ √ln2 を exp2 に渡すため）。
        public static readonly float ExponentialScale = Mathf.Sqrt(Mathf.Log(2f));

        public static float RemainingFraction(FogMode mode, float z, float density, float start, float end)
        {
            switch (mode)
            {
                case FogMode.Linear: return Mathf.Clamp01((end - z) / (end - start));
                case FogMode.Exponential: return Mathf.Clamp01(Mathf.Exp(-ExponentialScale * density * z));
                default: return Mathf.Clamp01(Mathf.Exp(-(density * z) * (density * z)));
            }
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
                name = "Rendering 14 Sky",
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
                RenderSettings.fog = previousFog;
                RenderSettings.fogMode = previousFogMode;
                RenderSettings.fogColor = previousFogColor;
                RenderSettings.fogDensity = previousFogDensity;
                RenderSettings.fogStartDistance = previousFogStart;
                RenderSettings.fogEndDistance = previousFogEnd;
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
            materials.Clear();
            objects.Clear();
        }
    }
}
