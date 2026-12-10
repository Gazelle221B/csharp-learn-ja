// Adapted from Jasper Flick, Catlike Coding Rendering 8. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Reflections
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、色の付いた壁に囲まれた部屋で、鏡の球・粗い金属の球・つやのある球が
    // 周りの景色を映す様子を描きます。部屋の中には、ボックス投影を使うリアルタイムのリフレクションプローブを置きます。
    public sealed class Rendering08Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/08 Reflections";

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        // URP は GlossyEnvironmentReflection、Manual は自分で書いた読み方、Off は映り込みなしです。
        public ReflectionMode reflectionMode = ReflectionMode.URP;
        [Range(0f, 1f)] public float mirrorSmoothness = 0.95f;
        [Range(0f, 1f)] public float roughSmoothness = 0.55f;
        [Range(0f, 1f)] public float floorSmoothness = 0.8f;

        [Header("Reflection probe")]
        // オフにすると、部屋の中の物も空の画像（既定の映り込み）を映します。
        public bool useReflectionProbe = true;
        // 部屋の箱の中の位置に合わせて、映る場所をずらします。
        public bool boxProjection = true;
        // 画像の一辺の画素数です。2 の累乗（16、32、64、128、256 など）に丸めます。
        public int probeResolution = 128;

        [Header("Light and sky")]
        public Vector3 mainLightDirection = new Vector3(52f, -30f, 0f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        public static readonly Vector3 RoomSize = new Vector3(9f, 3.4f, 7f);
        public static readonly Vector3 RoomCenter = new Vector3(0f, 1.7f, 0.5f);

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
        Texture2D albedo, normalMap;
        bool savedSettings;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflectionTexture;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public ReflectionProbe Probe { get; private set; }
        public Cubemap SkyCubemap { get; private set; }
        public Renderer FloorRenderer { get; private set; }
        public Renderer MirrorRenderer { get; private set; }
        public Renderer RoughRenderer { get; private set; }
        public Renderer GlossyRenderer { get; private set; }
        public IReadOnlyList<Material> Materials => materials;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && Probe != null) ApplySettings();
        }

        public static Rendering08Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 08");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering08Scene>();
            scene.reflectionMode = mode;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Probe != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 2.4f, -6.2f);
            cameraObject.transform.localRotation = Quaternion.Euler(13f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 50f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.Hard;
            RenderSettings.sun = MainLight;

            // 空の画像です。部屋のプローブの外では、これが映り込みの元になります（既定の映り込み）。
            SkyCubemap = Register(CreateSkyCubemap(64, skyTop, skyHorizon, groundColor));

            // 部屋：床と、左（橙）・右（青緑）・奥（白）の壁。手前と天井は開けておきます。
            Vector3 half = RoomSize * 0.5f;
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, RoomCenter.z), new Vector3(90f, 0f, 0f),
                new Vector3(RoomSize.x, RoomSize.z, 1f), CreateMaterial(new Color(0.55f, 0.55f, 0.58f), 0f, floorSmoothness));
            CreateShape(PrimitiveType.Quad, new Vector3(0f, half.y, RoomCenter.z + half.z), Vector3.zero,
                new Vector3(RoomSize.x, RoomSize.y, 1f), CreateMaterial(new Color(0.92f, 0.92f, 0.9f), 0f, 0.2f));
            CreateShape(PrimitiveType.Quad, new Vector3(-half.x, half.y, RoomCenter.z), new Vector3(0f, -90f, 0f),
                new Vector3(RoomSize.z, RoomSize.y, 1f), CreateMaterial(new Color(0.95f, 0.45f, 0.12f), 0f, 0.2f));
            CreateShape(PrimitiveType.Quad, new Vector3(half.x, half.y, RoomCenter.z), new Vector3(0f, 90f, 0f),
                new Vector3(RoomSize.z, RoomSize.y, 1f), CreateMaterial(new Color(0.1f, 0.65f, 0.6f), 0f, 0.2f));

            // 3つの球：鏡のような金属、粗い金属、つやのある白いプラスチック。
            MirrorRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(-2.3f, 0.85f, 0.6f), Vector3.zero, Vector3.one * 1.7f,
                CreateMaterial(Color.white, 1f, mirrorSmoothness));
            RoughRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.85f, 1.1f), Vector3.zero, Vector3.one * 1.7f,
                CreateMaterial(new Color(1f, 0.86f, 0.62f), 1f, roughSmoothness));
            GlossyRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(2.3f, 0.85f, 0.6f), Vector3.zero, Vector3.one * 1.7f,
                CreateMaterial(new Color(0.85f, 0.15f, 0.15f), 0f, 0.92f));

            // 部屋と同じ大きさの箱を持つ、リアルタイムのリフレクションプローブです。
            var probeObject = new GameObject("Reflection Probe", typeof(ReflectionProbe));
            probeObject.transform.SetParent(transform, false);
            probeObject.transform.localPosition = RoomCenter;
            Probe = probeObject.GetComponent<ReflectionProbe>();
            Probe.mode = ReflectionProbeMode.Realtime;
            Probe.refreshMode = ReflectionProbeRefreshMode.ViaScripting;
            Probe.timeSlicingMode = ReflectionProbeTimeSlicingMode.NoTimeSlicing;
            Probe.size = RoomSize + new Vector3(0.02f, 0.02f, 0.02f);
            Probe.clearFlags = ReflectionProbeClearFlags.SolidColor;
            Probe.backgroundColor = skyHorizon;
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
            // 2つのプローブが重なる場所では混ぜ合わせ、プローブの外では空の画像を使います（既定）。
            shapeRenderer.reflectionProbeUsage = ReflectionProbeUsage.BlendProbesAndSkybox;
            return shapeRenderer;
        }

        // 今の設定を、マテリアルとプローブと光、既定の映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (Probe == null) return;
            foreach (Material material in materials) SetReflectionMode(material, reflectionMode);
            FloorRenderer.sharedMaterial.SetFloat(SmoothnessId, floorSmoothness);
            MirrorRenderer.sharedMaterial.SetFloat(SmoothnessId, mirrorSmoothness);
            RoughRenderer.sharedMaterial.SetFloat(SmoothnessId, roughSmoothness);

            MainLight.transform.localRotation = Quaternion.Euler(mainLightDirection);
            MainLight.color = new Color(1f, 0.97f, 0.92f, 1f);
            MainLight.intensity = 1f;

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
            RenderSettings.ambientLight = new Color(0.2f, 0.22f, 0.26f, 1f);
            // プローブに入っていない物は、この空の画像を映します。
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = SkyCubemap;

            Probe.enabled = useReflectionProbe;
            Probe.boxProjection = boxProjection;
            Probe.resolution = Mathf.ClosestPowerOfTwo(Mathf.Clamp(probeResolution, 16, 2048));
            // リアルタイムのプローブは、6つの向きを撮って、粗さ用にぼかした段（ミップマップ）も作ります。
            RenderProbe();
        }

        // 部品が動き出してから（Start）も撮り直します。止まっている部品のプローブは撮れないためです。
        void Start()
        {
            RenderProbe();
        }

        public int RenderProbe() => useReflectionProbe && Probe != null && Probe.isActiveAndEnabled ? Probe.RenderProbe() : -1;

        public static void SetReflectionMode(Material target, ReflectionMode mode)
        {
            target.SetFloat(ReflectionsId, (float)mode);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(ModeKeywords[i]);
                else target.DisableKeyword(ModeKeywords[i]);
            }
        }

        // 色と金属度と滑らかさを決めたマテリアルを作ります。このコンポーネントが破棄するときに片付けます。
        public Material CreateMaterial(Color tint, float metallic, float smoothness)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            if (albedo == null) albedo = Register(CreateAlbedoTexture(64));
            if (normalMap == null) normalMap = Register(CreateFlatNormalMap());
            var created = Register(new Material(found) { name = "Rendering 08 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, albedo);
            created.SetTextureScale(MainTexId, new Vector2(2f, 2f));
            created.SetTexture(NormalMapId, normalMap);
            created.SetFloat(BumpScaleId, 1f);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallic);
            created.SetFloat(SmoothnessId, smoothness);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ごく薄い格子の地の色です。床に映った物の形が分かりやすくなります。
        static Texture2D CreateAlbedoTexture(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 08 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool line = x % (size / 2) == 0 || y % (size / 2) == 0;
                    byte value = (byte)(line ? 215 : 250);
                    pixels[y * size + x] = new Color32(value, value, value, 255);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 平らな法線 (0, 0, 1) の法線マップです。A は 1 にします（第6回と同じ）。
        static Texture2D CreateFlatNormalMap()
        {
            var created = new Texture2D(4, 4, TextureFormat.RGBA32, false, true) { name = "Rendering 08 Flat Normals" };
            var pixels = new Color[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = new Color(0.5f, 0.5f, 1f, 1f);
            created.SetPixels(pixels);
            created.Apply(false);
            return created;
        }

        // キューブマップの面と、面の上の画素 (x, y) から、その画素が表す向きを求めます。
        // 行 0 が面の上の端です（Cubemap.SetPixels の並び）。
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

        // 上ほど濃い青、地平線は白っぽく、下は地面の色の空です。
        public static Color SkyColor(Vector3 direction, Color top, Color horizon, Color ground)
        {
            if (direction.y >= 0f) return Color.Lerp(horizon, top, Mathf.Sqrt(direction.y));
            return Color.Lerp(horizon, ground, Mathf.Clamp01(-direction.y * 4f));
        }

        public static Cubemap CreateSkyCubemap(int size, Color top, Color horizon, Color ground)
        {
            var created = new Cubemap(size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 08 Sky",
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
