// Adapted from Jasper Flick, Catlike Coding Rendering 7. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Shadows
{
    // 空のゲームオブジェクトに付けて Play を押すと、平行光とスポットライトの影が落ちる床と3つの物を描きます。
    public sealed class Rendering07Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/07 Shadows";
        public const string ReceiveShadowsOffKeyword = "_RECEIVE_SHADOWS_OFF";

        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int ReceiveShadowsOffId = Shader.PropertyToID("_ReceiveShadowsOff");
        static readonly int CasterOffsetFactorId = Shader.PropertyToID("_CasterOffsetFactor");
        static readonly int CasterOffsetUnitsId = Shader.PropertyToID("_CasterOffsetUnits");

        public Color tint = new Color(0.9f, 0.88f, 0.84f, 1f);
        [Range(0f, 2f)] public float bumpScale = 0.5f;
        [Range(0f, 1f)] public float smoothness = 0.3f;

        [Header("Main light")]
        // 平行光の回転（オイラー角）。x を小さくすると光が低くなり、影が長く伸びます。
        public Vector3 mainLightDirection = new Vector3(48f, -35f, 0f);
        // None は影なし、Hard はくっきり、Soft はふちをぼかした影です（Soft は URP アセットで許可したときだけ）。
        public LightShadows mainShadows = LightShadows.Hard;
        [Range(0f, 1f)] public float shadowStrength = 1f;

        [Header("Bias")]
        // オンなら URP アセットの Depth Bias と Normal Bias を使います。オフならこの下の値を使います。
        public bool usePipelineBias = true;
        // 単位は「影の画像の1画素の大きさ」です。0 にすると、面に縞模様（シャドウアクネ）が出やすくなります。
        [Range(0f, 10f)] public float depthBias = 1f;
        [Range(0f, 10f)] public float normalBias = 1f;
        // オンにすると、URP が影の画像を描くときに足す固定のずれを打ち消します。バイアス 0 と組み合わせると縞模様が見えます。
        public bool cancelHardwareOffset;

        [Header("Spotlight")]
        public bool enableSpotlight = true;
        // 追加の光の影は、URP アセットで Additional Lights の Cast Shadows をオンにしたときだけ描かれます。
        public LightShadows spotShadows = LightShadows.Hard;
        [Range(0f, 20f)] public float spotlightIntensity = 12f;

        [Header("Receivers and casters")]
        public bool receiveShadows = true;
        public bool castShadows = true;
        public Color ambientColor = new Color(0.17f, 0.19f, 0.24f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        bool savedAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Light Spotlight { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer[] CasterRenderers { get; private set; }
        public Material SurfaceMaterial { get; private set; }
        public Texture2D NormalMap { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && SurfaceMaterial != null) ApplySettings();
        }

        public static Rendering07Scene Create()
        {
            var root = new GameObject("Rendering 07");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering07Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 5f, -8.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(27f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 42f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            MainLight = CreateLight("Directional Light", LightType.Directional, Vector3.zero);
            RenderSettings.sun = MainLight;
            // 球の上から右へ向けて、細い柱ごしに床を照らします。柱の影が右へ伸びます。
            Spotlight = CreateLight("Spotlight", LightType.Spot, new Vector3(0.8f, 2.8f, 0.4f));
            Spotlight.transform.localRotation = Quaternion.Euler(37f, 65f, 0f);

            NormalMap = Register(CreateTileNormalMap(128));
            SurfaceMaterial = CreateMaterial();
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 1f), new Vector3(90f, 0f, 0f),
                new Vector3(12f, 9f, 1f));
            CasterRenderers = new[]
            {
                CreateShape(PrimitiveType.Cube, new Vector3(-2.6f, 0.65f, 0.6f), new Vector3(0f, 30f, 0f), Vector3.one * 1.3f),
                CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.75f, 0.2f), Vector3.zero, Vector3.one * 1.5f),
                CreateShape(PrimitiveType.Cube, new Vector3(2.4f, 1.25f, 1.3f), new Vector3(0f, 15f, 0f), new Vector3(0.5f, 2.5f, 0.5f)),
            };
            ApplySettings();
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        Light CreateLight(string lightName, LightType type, Vector3 position)
        {
            var lightObject = new GameObject(lightName, typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localPosition = position;
            var created = lightObject.GetComponent<Light>();
            created.type = type;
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

        // 今の設定を、マテリアルと2つの光と、物の影の設定へ書き込みます。
        public void ApplySettings()
        {
            if (SurfaceMaterial == null) return;
            SurfaceMaterial.SetColor(TintId, tint);
            SurfaceMaterial.SetFloat(BumpScaleId, bumpScale);
            SurfaceMaterial.SetFloat(SmoothnessId, smoothness);
            SetReceiveShadows(SurfaceMaterial, receiveShadows);
            CancelHardwareOffset(SurfaceMaterial, cancelHardwareOffset);

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.97f, 0.92f, 1f);
            MainLight.intensity = 1.1f;
            MainLight.shadows = mainShadows;
            MainLight.shadowStrength = shadowStrength;
            ApplyBias(MainLight, usePipelineBias, depthBias, normalBias);

            Spotlight.enabled = enableSpotlight;
            Spotlight.color = new Color(1f, 0.72f, 0.42f, 1f);
            Spotlight.intensity = spotlightIntensity;
            Spotlight.range = 10f;
            Spotlight.spotAngle = 70f;
            Spotlight.innerSpotAngle = 50f;
            Spotlight.shadows = spotShadows;
            ApplyBias(Spotlight, usePipelineBias, depthBias, normalBias);

            // 影を落とすかどうかは、Renderer の Cast Shadows（shadowCastingMode）で決めます。
            ShadowCastingMode casting = castShadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            foreach (Renderer caster in CasterRenderers) caster.shadowCastingMode = casting;
            FloorRenderer.shadowCastingMode = ShadowCastingMode.Off;

            if (!savedAmbient)
            {
                previousAmbientMode = RenderSettings.ambientMode;
                previousAmbientLight = RenderSettings.ambientLight;
                previousProbe = RenderSettings.ambientProbe;
                savedAmbient = true;
            }
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = ambientColor;
        }

        // URP の光は、ふつうは URP アセットのバイアスを使います。usePipelineSettings をオフにすると、
        // Light の shadowBias と shadowNormalBias（どちらも影の画像の1画素の大きさが単位）を使います。
        public static void ApplyBias(Light target, bool usePipeline, float depth, float normal)
        {
            UniversalAdditionalLightData data = target.GetUniversalAdditionalLightData();
            data.usePipelineSettings = usePipeline;
            target.shadowBias = depth;
            target.shadowNormalBias = normal;
        }

        // URP の ShadowUtils は影の画像を描く前に SetGlobalDepthBias(1, 2.5) を呼びます。
        // シェーダーの Offset はそれに足されるので、−2.5 と −1 を入れると打ち消せます。
        public static void CancelHardwareOffset(Material target, bool cancel)
        {
            target.SetFloat(CasterOffsetFactorId, cancel ? -2.5f : 0f);
            target.SetFloat(CasterOffsetUnitsId, cancel ? -1f : 0f);
        }

        // _RECEIVE_SHADOWS_OFF を有効にすると、URP の Shadows.hlsl は影を計算しません。
        public static void SetReceiveShadows(Material target, bool receive)
        {
            target.SetFloat(ReceiveShadowsOffId, receive ? 0f : 1f);
            if (receive) target.DisableKeyword(ReceiveShadowsOffKeyword);
            else target.EnableKeyword(ReceiveShadowsOffKeyword);
        }

        // 作ったマテリアルと画像は、このコンポーネントが破棄するときに一緒に片付けます。
        public Material CreateMaterial()
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = "Rendering 07 Material" });
            created.SetTexture(MainTexId, Register(CreateAlbedoTexture(64)));
            created.SetTextureScale(MainTexId, new Vector2(2f, 2f));
            if (NormalMap == null) NormalMap = Register(CreateTileNormalMap(128));
            created.SetTexture(NormalMapId, NormalMap);
            created.SetColor(TintId, tint);
            created.SetFloat(BumpScaleId, bumpScale);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, smoothness);
            SetReceiveShadows(created, true);
            return created;
        }

        // 薄い格子の地の色です。影のふちが見やすくなります。
        static Texture2D CreateAlbedoTexture(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 07 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool line = x % (size / 4) == 0 || y % (size / 4) == 0;
                    byte value = (byte)(line ? 205 : 245);
                    pixels[y * size + x] = new Color32(value, value, value, 255);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 第6回と同じ、縁が斜面になったタイルの高さです（16 画素ごと）。
        public static float TileHeight(int x, int y)
        {
            const int cell = 16;
            float lx = x % cell + 0.5f, ly = y % cell + 0.5f;
            float edge = Mathf.Min(Mathf.Min(lx, cell - lx), Mathf.Min(ly, cell - ly));
            return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(1f, 4.5f, edge));
        }

        // 高さの中心差分から作る法線マップです。A は 1 にします（第6回の EncodeNormal と同じ）。
        public static Texture2D CreateTileNormalMap(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true, true)
            {
                name = "Rendering 07 Normals",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            float H(int x, int y) => TileHeight((x + size) % size, (y + size) % size);
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float du = (H(x - 1, y) - H(x + 1, y)) * 0.5f;
                    float dv = (H(x, y - 1) - H(x, y + 1)) * 0.5f;
                    Vector3 n = new Vector3(du, dv, 1f).normalized;
                    pixels[y * size + x] = new Color(n.x * 0.5f + 0.5f, n.y * 0.5f + 0.5f, n.z * 0.5f + 0.5f, 1f);
                }
            }
            created.SetPixels(pixels);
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
            if (savedAmbient)
            {
                RenderSettings.ambientMode = previousAmbientMode;
                RenderSettings.ambientLight = previousAmbientLight;
                RenderSettings.ambientProbe = previousProbe;
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
