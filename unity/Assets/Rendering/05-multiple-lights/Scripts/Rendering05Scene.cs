// Adapted from Jasper Flick, Catlike Coding Rendering 5. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.MultipleLights
{
    public enum LightDebug
    {
        Full = 0,
        MainOnly = 1,
        AdditionalOnly = 2,
        VertexOnly = 3,
        IndirectSH = 4,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、平行光・点光源・スポットライトと環境光で照らした床と球を描きます。
    public sealed class Rendering05Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/05 Multiple Lights";

        static readonly string[] DebugKeywords =
        {
            "_LIGHTDEBUG_FULL", "_LIGHTDEBUG_MAINONLY", "_LIGHTDEBUG_ADDITIONALONLY", "_LIGHTDEBUG_VERTEXONLY",
            "_LIGHTDEBUG_INDIRECTSH",
        };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int LightDebugId = Shader.PropertyToID("_LightDebug");

        public LightDebug debugMode = LightDebug.Full;
        public Color tint = new Color(0.92f, 0.9f, 0.86f, 1f);
        [Range(0f, 1f)] public float metallic = 0f;
        [Range(0f, 1f)] public float smoothness = 0.45f;

        [Header("Lights")]
        public bool enableMainLight = true;
        public Vector3 mainLightDirection = new Vector3(50f, -35f, 0f);
        [Range(0f, 2f)] public float mainLightIntensity = 0.35f;
        public bool enablePointLight = true;
        public Color pointLightColor = new Color(1f, 0.62f, 0.25f, 1f);
        [Range(0.5f, 10f)] public float pointLightRange = 4f;
        [Range(0f, 10f)] public float pointLightIntensity = 3f;
        public bool enableSpotlight = true;
        public Color spotlightColor = new Color(0.55f, 0.8f, 1f, 1f);
        [Range(10f, 120f)] public float spotAngle = 55f;
        [Range(0f, 20f)] public float spotlightIntensity = 7f;
        public bool enableSpotCookie = true;

        [Header("Ambient (Trilight)")]
        public Color ambientSkyColor = new Color(0.22f, 0.3f, 0.45f, 1f);
        public Color ambientEquatorColor = new Color(0.1f, 0.1f, 0.11f, 1f);
        public Color ambientGroundColor = new Color(0.2f, 0.12f, 0.07f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        bool savedAmbient;
        AmbientMode previousAmbientMode;
        Color previousSky, previousEquator, previousGround;
        SphericalHarmonicsL2 previousProbe;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Light PointLight { get; private set; }
        public Light Spotlight { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer[] SphereRenderers { get; private set; }
        public Material SurfaceMaterial { get; private set; }
        public Texture2D SpotCookie { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && SurfaceMaterial != null) ApplySettings();
        }

        public static Rendering05Scene Create(LightDebug mode = LightDebug.Full)
        {
            var root = new GameObject("Rendering 05");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering05Scene>();
            scene.debugMode = mode;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (SurfaceMaterial != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 3.4f, -8.2f);
            cameraObject.transform.localRotation = Quaternion.Euler(20f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 42f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            // 主ライト：一番明るい平行光か RenderSettings.sun です。
            MainLight = CreateLight("Directional Light", LightType.Directional, Vector3.zero);
            RenderSettings.sun = MainLight;
            // 追加の光：点光源（全方向）とスポットライト（円すいの範囲だけ）。
            PointLight = CreateLight("Point Light", LightType.Point, new Vector3(-1.25f, 1.5f, -0.9f));
            Spotlight = CreateLight("Spotlight", LightType.Spot, new Vector3(2.1f, 3.6f, -0.6f));
            Spotlight.transform.localRotation = Quaternion.Euler(80f, -10f, 0f);
            SpotCookie = CreateRingCookie();

            SurfaceMaterial = CreateMaterial(debugMode, tint, metallic, smoothness);
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.6f), new Vector3(90f, 0f, 0f),
                new Vector3(10f, 7f, 1f));
            SphereRenderers = new[]
            {
                CreateShape(PrimitiveType.Sphere, new Vector3(-2.3f, 0.75f, 0f), Vector3.zero, Vector3.one * 1.5f),
                CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.75f, 0.4f), Vector3.zero, Vector3.one * 1.5f),
                CreateShape(PrimitiveType.Sphere, new Vector3(2.3f, 0.75f, 0f), Vector3.zero, Vector3.one * 1.5f),
            };
            ApplySettings();
        }

        Light CreateLight(string lightName, LightType type, Vector3 position)
        {
            var lightObject = new GameObject(lightName, typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localPosition = position;
            var created = lightObject.GetComponent<Light>();
            created.type = type;
            created.shadows = LightShadows.None;
            return created;
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            shapeRenderer.sharedMaterial = SurfaceMaterial;
            return shapeRenderer;
        }

        // 今の設定を、マテリアルと3つの光と環境光へ書き込みます。
        public void ApplySettings()
        {
            if (SurfaceMaterial == null) return;
            SurfaceMaterial.SetColor(TintId, tint);
            SurfaceMaterial.SetFloat(MetallicId, metallic);
            SurfaceMaterial.SetFloat(SmoothnessId, smoothness);
            SetLightDebug(SurfaceMaterial, debugMode);

            MainLight.enabled = enableMainLight;
            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.96f, 0.9f, 1f);
            MainLight.intensity = mainLightIntensity;

            PointLight.enabled = enablePointLight;
            PointLight.color = pointLightColor;
            PointLight.range = pointLightRange;
            PointLight.intensity = pointLightIntensity;

            Spotlight.enabled = enableSpotlight;
            Spotlight.color = spotlightColor;
            Spotlight.spotAngle = spotAngle;
            Spotlight.innerSpotAngle = spotAngle * 0.7f;
            Spotlight.range = 9f;
            Spotlight.intensity = spotlightIntensity;
            // URP ではスポットライトのクッキーに 2D の画像を使います。
            Spotlight.cookie = enableSpotCookie ? SpotCookie : null;

            ApplyAmbient(ambientSkyColor, ambientEquatorColor, ambientGroundColor);
        }

        // 上・横・下の3色の環境光（Trilight）にします。Unity はこれを球面調和（SH）の9つの係数にまとめます。
        public void ApplyAmbient(Color sky, Color equator, Color ground)
        {
            if (!savedAmbient)
            {
                previousAmbientMode = RenderSettings.ambientMode;
                previousSky = RenderSettings.ambientSkyColor;
                previousEquator = RenderSettings.ambientEquatorColor;
                previousGround = RenderSettings.ambientGroundColor;
                previousProbe = RenderSettings.ambientProbe;
                savedAmbient = true;
            }
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = sky;
            RenderSettings.ambientEquatorColor = equator;
            RenderSettings.ambientGroundColor = ground;
        }

        // キーワードを 1 つだけ有効にすると、シェーダーの #if の行き先が切り替わります。
        public static void SetLightDebug(Material target, LightDebug mode)
        {
            target.SetFloat(LightDebugId, (float)mode);
            for (int i = 0; i < DebugKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(DebugKeywords[i]);
                else target.DisableKeyword(DebugKeywords[i]);
            }
        }

        // 作ったマテリアルは、このコンポーネントが破棄するときに一緒に片付けます。
        public Material CreateMaterial(LightDebug mode, Color color, float metallicValue, float smoothnessValue)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = "Rendering 05 Material" };
            owned.Add(created);
            created.SetTexture(MainTexId, CreateAlbedoTexture());
            created.SetColor(TintId, color);
            created.SetFloat(MetallicId, metallicValue);
            created.SetFloat(SmoothnessId, smoothnessValue);
            SetLightDebug(created, mode);
            return created;
        }

        // 床と球に薄い格子を描く画像です。光の形が分かりやすくなります。
        Texture2D CreateAlbedoTexture(int size = 64)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 05 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            owned.Add(created);
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool line = x % (size / 4) == 0 || y % (size / 4) == 0;
                    byte value = (byte)(line ? 200 : 255);
                    pixels[y * size + x] = new Color32(value, value, value, 255);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 中心が暗く、輪だけが明るいクッキーです。円すいの外側に当たる画像の端は 0 にします。
        public Texture2D CreateRingCookie(int size = 128)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, false, true)
            {
                name = "Rendering 05 Ring Cookie",
                wrapMode = TextureWrapMode.Clamp,
                filterMode = FilterMode.Bilinear,
            };
            owned.Add(created);
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size - 0.5f;
                    float v = (y + 0.5f) / size - 0.5f;
                    float radius = Mathf.Sqrt(u * u + v * v);
                    byte value = (byte)Mathf.RoundToInt(RingCookieValue(radius) * 255f);
                    pixels[y * size + x] = new Color32(value, value, value, value);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(false);
            return created;
        }

        // 画像の中心からの距離 radius（端で 0.5）に対するクッキーの明るさです。
        public static float RingCookieValue(float radius)
        {
            float inner = Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.17f, 0.21f, radius));
            float outer = 1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.41f, 0.45f, radius));
            return inner * outer;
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
            if (savedAmbient)
            {
                RenderSettings.ambientMode = previousAmbientMode;
                RenderSettings.ambientSkyColor = previousSky;
                RenderSettings.ambientEquatorColor = previousEquator;
                RenderSettings.ambientGroundColor = previousGround;
                RenderSettings.ambientProbe = previousProbe;
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
