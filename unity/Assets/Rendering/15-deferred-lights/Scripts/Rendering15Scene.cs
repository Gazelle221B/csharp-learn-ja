// Adapted from Jasper Flick, Catlike Coding Rendering 15. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.DeferredLights
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、床の上に球と箱と柱を並べ、影を落とす主光源を1つ置きます。
    // 手前にはガラスの球を1つ置きます。カメラには DeferredLightsView が付き、主光源の光をだれが足すかを選べます。
    // 自分のパスは主光源の光しか足さないので、この場面には点光源を置かず、霧も切っておきます（破棄すると元に戻します）。
    public sealed class Rendering15Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/15 Deferred Lights";
        public const int TextureSize = 128;
        public const int ObjectCount = 7;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        public ReflectionMode reflectionMode = ReflectionMode.URP;
        // 主光源の光を、URP の光のパスで足すか、自分のパスで足すか（影あり・なし）、世界の位置を見せるかです。
        public DeferredLightsMode lightsMode = DeferredLightsMode.Mine;

        [Header("Light and sky")]
        [Range(0f, 2f)] public float lightIntensity = 1.1f;
        public Vector3 mainLightDirection = new Vector3(42f, -35f, 0f);
        // オンなら、主光源がゆっくり回り、影の向きが変わります。
        public bool rotateLight;
        public Color ambientColor = new Color(0.25f, 0.27f, 0.32f, 1f);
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

        public Camera ViewCamera { get; private set; }
        public DeferredLightsView View { get; private set; }
        public Light MainLight { get; private set; }
        public Cubemap SkyCubemap { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer GlassRenderer { get; private set; }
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

        void Update()
        {
            if (!rotateLight || MainLight == null) return;
            mainLightDirection.y = Mathf.Repeat(mainLightDirection.y + 20f * Time.deltaTime, 360f);
            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
        }

        public static Rendering15Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 15");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering15Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 5.2f, -7.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(32f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 55f;
            View = cameraObject.AddComponent<DeferredLightsView>();

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.Soft;
            RenderSettings.sun = MainLight;

            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));

            Material floor = CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture(MainTexId, Register(CreateChecker(TextureSize)));
            floor.SetTextureScale(MainTexId, new Vector2(6f, 4f));
            FloorRenderer = CreateShape(PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f), new Vector3(14f, 10f, 1f), floor);

            var shapes = new (PrimitiveType type, Vector3 position, Vector3 scale, Color color, float metallic, float smoothness)[]
            {
                (PrimitiveType.Sphere, new Vector3(-3.2f, 0.7f, 1.2f), Vector3.one * 1.4f, new Color(0.9f, 0.4f, 0.3f), 0f, 0.6f),
                (PrimitiveType.Cube, new Vector3(-1.1f, 0.6f, 1.8f), Vector3.one * 1.2f, new Color(0.95f, 0.8f, 0.35f), 1f, 0.7f),
                (PrimitiveType.Cylinder, new Vector3(1.1f, 1.2f, 1.6f), new Vector3(0.8f, 1.2f, 0.8f), new Color(0.4f, 0.8f, 0.5f), 0f, 0.4f),
                (PrimitiveType.Sphere, new Vector3(3.2f, 0.7f, 1.2f), Vector3.one * 1.4f, new Color(0.4f, 0.6f, 0.95f), 1f, 0.85f),
                (PrimitiveType.Cube, new Vector3(-2.4f, 0.4f, -1.2f), Vector3.one * 0.8f, new Color(0.75f, 0.5f, 0.9f), 0f, 0.3f),
                (PrimitiveType.Capsule, new Vector3(2.4f, 0.9f, -1.0f), new Vector3(0.7f, 0.9f, 0.7f), new Color(0.9f, 0.6f, 0.75f), 0.5f, 0.6f),
                (PrimitiveType.Cube, new Vector3(0f, 1.3f, 3.6f), new Vector3(5f, 2.6f, 0.4f), new Color(0.7f, 0.72f, 0.78f), 0f, 0.2f),
            };
            foreach (var shape in shapes)
            {
                objects.Add(CreateShape(shape.type, shape.position, new Vector3(0f, 25f, 0f), shape.scale,
                    CreateMaterial(shape.color, shape.metallic, shape.smoothness)));
            }

            // ガラスの球は透明なので G バッファに書かず、自分の光のパスより後に Forward で描かれます。
            Material glass = CreateMaterial(new Color(0.75f, 0.92f, 1f, 1f), 0f, 0.95f);
            DeferredLightsKeywords.SetRenderingMode(glass, RenderingMode.Transparent);
            GlassRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.8f, -1.8f), Vector3.zero, Vector3.one * 1.3f, glass);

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

        // 今の設定を、カメラの表示、マテリアル、光、環境光と映り込みへ書き込みます。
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
                savedSettings = true;
            }
            // URP の霧は光のパスの最後に掛かるので、自分のパスで上書きすると消えます。この場面では霧を使いません。
            RenderSettings.fog = false;
            View.mode = lightsMode;

            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);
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
            var created = Register(new Material(found) { name = "Rendering 15 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in DeferredLightsKeywords.TextureKeywords) created.SetTexture(property, null);
            DeferredLightsKeywords.SyncTextureKeywords(created);
            DeferredLightsKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        public static Texture2D CreateChecker(int size)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, false)
            {
                name = "Rendering 15 Checker",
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
                name = "Rendering 15 Sky",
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
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
            materials.Clear();
            objects.Clear();
        }
    }
}
