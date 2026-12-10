// Adapted from Jasper Flick, Catlike Coding Rendering 13. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.DeferredShading
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、床に9つの物を並べ、色の違う点光源をたくさん灯します。
    // 手前にはガラスの球を1つ置きます。Universal Renderer アセットの Rendering Path を Deferred にすると、
    // 不透明な物は G バッファを通して光を受け、ガラスの球だけは Forward で描かれます。
    // Renderer Features に GBufferViewFeature を足すと、gBufferChannel で G バッファの1枚を画面に出せます。
    public sealed class Rendering13Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/13 Deferred Shading";
        public const int TextureSize = 128;
        public const int MaxPointLights = 16;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        // 9つの物の色・金属度・なめらかさです。真ん中の物だけ光ります（発光）。
        static readonly (Color color, float metallic, float smoothness)[] ObjectLooks =
        {
            (new Color(0.9f, 0.35f, 0.3f), 0f, 0.3f), (new Color(0.95f, 0.8f, 0.35f), 1f, 0.7f), (new Color(0.35f, 0.75f, 0.45f), 0f, 0.6f),
            (new Color(0.8f, 0.8f, 0.85f), 1f, 0.9f), (new Color(0.2f, 0.2f, 0.25f), 0f, 0.5f), (new Color(0.35f, 0.55f, 0.95f), 0f, 0.8f),
            (new Color(0.75f, 0.5f, 0.9f), 0f, 0.2f), (new Color(0.9f, 0.55f, 0.3f), 1f, 0.5f), (new Color(0.85f, 0.85f, 0.8f), 0f, 0.4f),
        };

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("G-buffer")]
        // GBufferViewFeature を Renderer に足したとき、カメラの画面をこの1枚に置き換えます。Off なら完成した絵です。
        public GBufferChannel gBufferChannel = GBufferChannel.Off;

        [Header("Lights")]
        [Range(0, MaxPointLights)] public int pointLightCount = 8;
        [Range(1f, 6f)] public float pointLightRange = 3f;
        [Range(0f, 4f)] public float pointLightIntensity = 1.6f;
        // 点光源を、床の上でゆっくり回します。
        public bool animateLights = true;
        [Range(0f, 2f)] public float mainLightIntensity = 0.35f;
        public Vector3 mainLightDirection = new Vector3(50f, 30f, 0f);

        [Header("Glass sphere")]
        [Range(0f, 1f)] public float glassAlpha = 0.25f;

        [Header("Sky")]
        public Color ambientColor = new Color(0.12f, 0.13f, 0.16f, 1f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        readonly List<Renderer> objects = new List<Renderer>();
        readonly List<Light> pointLights = new List<Light>();
        bool savedSettings;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflectionTexture;
        float lightAngle;

        public Camera ViewCamera { get; private set; }
        public GBufferView View { get; private set; }
        public Light MainLight { get; private set; }
        public Cubemap SkyCubemap { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer GlassRenderer { get; private set; }
        // 床に並べた9つの物です（左奥から右手前へ）。
        public IReadOnlyList<Renderer> Objects => objects;
        public IReadOnlyList<Light> PointLights => pointLights;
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
            if (!animateLights || FloorRenderer == null) return;
            lightAngle += Time.deltaTime * 20f;
            PlacePointLights();
        }

        public static Rendering13Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 13");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering13Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 6.2f, -8.4f);
            cameraObject.transform.localRotation = Quaternion.Euler(36f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 45f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);
            View = cameraObject.AddComponent<GBufferView>();

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.Soft;
            RenderSettings.sun = MainLight;

            for (int i = 0; i < MaxPointLights; i++)
            {
                var pointObject = new GameObject($"Point Light {i}", typeof(Light));
                pointObject.transform.SetParent(transform, false);
                var point = pointObject.GetComponent<Light>();
                point.type = LightType.Point;
                point.shadows = LightShadows.None;
                // 色相を少しずつずらした、明るい色にします。
                point.color = Color.HSVToRGB(i / (float)MaxPointLights, 0.65f, 1f);
                pointLights.Add(point);
            }

            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));

            Material floor = CreateMaterial(Color.white, 0f, 0.2f);
            floor.SetTexture(MainTexId, Register(CreateChecker(TextureSize)));
            floor.SetTextureScale(MainTexId, new Vector2(7f, 5f));
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 1f), new Vector3(90f, 0f, 0f),
                new Vector3(14f, 10f, 1f), floor);

            for (int i = 0; i < ObjectLooks.Length; i++)
            {
                var (color, metallic, smoothness) = ObjectLooks[i];
                Material material = CreateMaterial(color, metallic, smoothness);
                if (i == 4) material.SetColor(EmissionColorId, new Color(1f, 0.55f, 0.2f) * 1.2f);
                PrimitiveType type = i % 2 == 0 ? PrimitiveType.Sphere : PrimitiveType.Cube;
                int column = i % 3, row = i / 3;
                float size = type == PrimitiveType.Sphere ? 1.1f : 0.9f;
                objects.Add(CreateShape(type, new Vector3((column - 1) * 2.4f, size * 0.5f, (1 - row) * 2.2f + 1f),
                    new Vector3(0f, 25f * i, 0f), Vector3.one * size, material));
            }

            // ガラスの球は透明（Transparent）なので、Deferred でも G バッファには書かず、Forward で描かれます。
            Material glass = CreateMaterial(new Color(0.75f, 0.92f, 1f, 1f), 0f, 0.95f);
            DeferredShadingKeywords.SetRenderingMode(glass, RenderingMode.Transparent);
            GlassRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.9f, -2.6f), Vector3.zero, Vector3.one * 1.5f, glass);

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

        // 点光源を、床の上の円に等しい間隔で並べます。
        void PlacePointLights()
        {
            for (int i = 0; i < pointLights.Count; i++)
            {
                float angle = (lightAngle + 360f * i / Mathf.Max(1, pointLightCount)) * Mathf.Deg2Rad;
                float radius = i % 2 == 0 ? 3.6f : 1.8f;
                pointLights[i].transform.localPosition = new Vector3(Mathf.Cos(angle) * radius, 1.3f, Mathf.Sin(angle) * radius + 1f);
            }
        }

        // 今の設定を、マテリアル、光、G バッファの表示、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (FloorRenderer == null) return;
            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);
            View.channel = gBufferChannel;

            Material glass = GlassRenderer.sharedMaterial;
            Color tint = glass.GetColor(TintId);
            tint.a = glassAlpha;
            glass.SetColor(TintId, tint);

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.96f, 0.9f, 1f);
            MainLight.intensity = mainLightIntensity;
            MainLight.enabled = mainLightIntensity > 0f;
            for (int i = 0; i < pointLights.Count; i++)
            {
                pointLights[i].enabled = i < pointLightCount;
                pointLights[i].range = pointLightRange;
                pointLights[i].intensity = pointLightIntensity;
            }
            PlacePointLights();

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
            var created = Register(new Material(found) { name = "Rendering 13 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in DeferredShadingKeywords.TextureKeywords) created.SetTexture(property, null);
            DeferredShadingKeywords.SyncTextureKeywords(created);
            DeferredShadingKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        // 床の明るい市松模様です。
        public static Texture2D CreateChecker(int size)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, false)
            {
                name = "Rendering 13 Checker",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    pixels[y * size + x] = ((x / (size / 2)) + (y / (size / 2))) % 2 == 0
                        ? new Color(0.8f, 0.8f, 0.82f) : new Color(0.62f, 0.62f, 0.66f);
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
                name = "Rendering 13 Sky",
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
            objects.Clear();
            pointLights.Clear();
        }
    }
}
