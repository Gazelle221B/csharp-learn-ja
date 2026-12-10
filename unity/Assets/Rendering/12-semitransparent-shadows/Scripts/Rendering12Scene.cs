// Adapted from Jasper Flick, Catlike Coding Rendering 12. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.SemitransparentShadows
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、色ガラスの板を3枚と、ガラスの球を1つ並べます。
    // 板は左から右へだんだん不透明になり（α 0 → 1）、左から切り抜きの影、半透明の影、影なしです。
    public sealed class Rendering12Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/12 Semitransparent Shadows";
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

        static readonly Color[] PanelColors =
        {
            new Color(1f, 0.62f, 0.25f), new Color(0.3f, 0.85f, 0.75f), new Color(0.7f, 0.5f, 1f),
        };

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("Panels")]
        // 板の描画モードです。Fade か Transparent を選びます。
        public RenderingMode panelMode = RenderingMode.Fade;
        public ShadowMode leftPanelShadows = ShadowMode.Cutout;
        public ShadowMode middlePanelShadows = ShadowMode.Semitransparent;
        public ShadowMode rightPanelShadows = ShadowMode.Off;
        // 色の A です。画像の A（左 0 → 右 1）に掛けます。
        [Range(0f, 1f)] public float panelAlpha = 1f;
        // 切り抜きの影で、α がこれより小さい所を切り抜きます。
        [Range(0f, 1f)] public float alphaCutoff = 0.5f;

        [Header("Glass sphere")]
        public ShadowMode sphereShadows = ShadowMode.Semitransparent;
        [Range(0f, 1f)] public float sphereAlpha = 0.35f;

        [Header("Light and sky")]
        [Range(0f, 2f)] public float lightIntensity = 1.1f;
        public Vector3 mainLightDirection = new Vector3(45f, 25f, 0f);
        public Color ambientColor = new Color(0.3f, 0.32f, 0.37f, 1f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        readonly List<Renderer> panels = new List<Renderer>();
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
        public Renderer SphereRenderer { get; private set; }
        // 左から右へ α が 0 から 1 に増える白い画像です。
        public Texture2D GradientTexture { get; private set; }
        // 左・真ん中・右の板です。
        public IReadOnlyList<Renderer> Panels => panels;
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

        public static Rendering12Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 12");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering12Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 5.3f, -8.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(28f, 0f, 0f);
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
            GradientTexture = Register(CreateGradientTexture(TextureSize));

            Material floor = CreateMaterial(Color.white, 0f, 0.15f);
            floor.SetTexture(MainTexId, Register(CreateChecker(TextureSize)));
            floor.SetTextureScale(MainTexId, new Vector2(6f, 4f));
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 1f), new Vector3(90f, 0f, 0f),
                new Vector3(12f, 8f, 1f), floor);

            for (int i = 0; i < PanelColors.Length; i++)
            {
                Material panel = CreateMaterial(PanelColors[i], 0f, 0.6f);
                panel.SetTexture(MainTexId, GradientTexture);
                panels.Add(CreateShape(PrimitiveType.Quad, new Vector3(-3.3f + 2.2f * i, 0.95f, 0f), Vector3.zero,
                    new Vector3(1.7f, 1.7f, 1f), panel));
            }

            Material glass = CreateMaterial(new Color(0.75f, 0.92f, 1f, 1f), 0f, 0.95f);
            SemitransparentShadowKeywords.SetRenderingMode(glass, RenderingMode.Transparent);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(3.3f, 0.85f, 0f), Vector3.zero, Vector3.one * 1.5f, glass);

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

        // 今の設定を、板と球のマテリアル、光、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (FloorRenderer == null) return;
            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);
            RenderingMode mode = SemitransparentShadowKeywords.IsTransparent(panelMode) ? panelMode : RenderingMode.Fade;
            ShadowMode[] shadows = { leftPanelShadows, middlePanelShadows, rightPanelShadows };
            for (int i = 0; i < panels.Count; i++)
            {
                Material material = panels[i].sharedMaterial;
                SemitransparentShadowKeywords.SetRenderingMode(material, mode);
                SemitransparentShadowKeywords.SetShadowMode(material, shadows[i]);
                material.SetColor(TintId, new Color(PanelColors[i].r, PanelColors[i].g, PanelColors[i].b, panelAlpha));
                material.SetFloat(CutoffId, alphaCutoff);
            }

            Material glass = SphereRenderer.sharedMaterial;
            SemitransparentShadowKeywords.SetShadowMode(glass, sphereShadows);
            Color tint = glass.GetColor(TintId);
            tint.a = sphereAlpha;
            glass.SetColor(TintId, tint);
            glass.SetFloat(CutoffId, alphaCutoff);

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
            var created = Register(new Material(found) { name = "Rendering 12 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in SemitransparentShadowKeywords.TextureKeywords) created.SetTexture(property, null);
            SemitransparentShadowKeywords.SyncTextureKeywords(created);
            SemitransparentShadowKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        static Texture2D NewTexture(int size, string textureName) =>
            new Texture2D(size, size, TextureFormat.RGBA32, true, false)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Clamp,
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

        // 左の端から右の端へ、α が 0 から 1 までまっすぐ増えます。
        public static float GradientAlpha(int x, int size) => x / (float)(size - 1);

        public static Texture2D CreateGradientTexture(int size) =>
            Fill(NewTexture(size, "Rendering 12 Gradient"), (x, y) => new Color(1f, 1f, 1f, GradientAlpha(x, size)));

        // 床の明るい市松模様です。影がよく見えるように、明るめにします。
        public static Texture2D CreateChecker(int size)
        {
            Texture2D texture = Fill(NewTexture(size, "Rendering 12 Checker"), (x, y) =>
                ((x / (size / 2)) + (y / (size / 2))) % 2 == 0 ? new Color(0.82f, 0.82f, 0.84f) : new Color(0.7f, 0.7f, 0.73f));
            texture.wrapMode = TextureWrapMode.Repeat;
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
                name = "Rendering 12 Sky",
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
            panels.Clear();
        }
    }
}
