// Adapted from Jasper Flick, Catlike Coding Rendering 10. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.MoreComplexity
{
    public enum ReflectionMode
    {
        URP = 0,
        Manual = 1,
        Off = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、目地（タイルのすき間）のある床と箱と球を描きます。
    // 目地の奥は遮蔽の画像で暗くなり、市松模様に選んだタイルだけに、細部マスクで細かいざらつきが付きます。
    public sealed class Rendering10Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/10 More Complexity";
        public const int TextureSize = 128;
        // 1枚の画像に 4 × 4 枚のタイルを並べます。タイル1枚は 32 画素です。
        public const int TilePixels = 32;

        static readonly string[] ModeKeywords = { "_REFLECTIONS_URP", "_REFLECTIONS_MANUAL", "_REFLECTIONS_OFF" };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        static readonly int DetailBumpScaleId = Shader.PropertyToID("_DetailBumpScale");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int ReflectionsId = Shader.PropertyToID("_Reflections");

        public ReflectionMode reflectionMode = ReflectionMode.URP;

        [Header("Maps")]
        public bool useNormalMap = true;
        // 遮蔽の画像には、金属度となめらかさと同じ画像（R 金属度・G 遮蔽・A なめらかさ）を使います。
        public bool useOcclusionMap = true;
        [Range(0f, 1f)] public float occlusionStrength = 1f;
        public bool useDetailAlbedo = true;
        public bool useDetailNormal = true;
        // オフにすると、全部のタイルに細部が付きます。
        public bool useDetailMask = true;

        [Header("Light and sky")]
        [Range(0f, 2f)] public float lightIntensity = 1f;
        public Vector3 mainLightDirection = new Vector3(35f, -40f, 0f);
        // 遮蔽は環境光と映り込みにだけ効くので、環境光を少し明るめにしておきます。
        public Color ambientColor = new Color(0.36f, 0.38f, 0.43f, 1f);
        public Color skyTop = new Color(0.24f, 0.45f, 0.85f, 1f);
        public Color skyHorizon = new Color(0.78f, 0.86f, 0.95f, 1f);
        public Color groundColor = new Color(0.32f, 0.25f, 0.18f, 1f);

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Material> materials = new List<Material>();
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
        public Renderer BoxRenderer { get; private set; }
        public Renderer SphereRenderer { get; private set; }
        public Texture2D TileAlbedo { get; private set; }
        public Texture2D TileNormals { get; private set; }
        // R 金属度・G 遮蔽・A なめらかさをまとめた1枚の画像です。
        public Texture2D TileMask { get; private set; }
        public Texture2D DetailAlbedo { get; private set; }
        public Texture2D DetailNormals { get; private set; }
        public Texture2D DetailMask { get; private set; }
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

        public static Rendering10Scene Create(ReflectionMode mode = ReflectionMode.URP)
        {
            var root = new GameObject("Rendering 10");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering10Scene>();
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
            cameraObject.transform.localPosition = new Vector3(0f, 3.3f, -5.2f);
            cameraObject.transform.localRotation = Quaternion.Euler(30f, 0f, 0f);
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
            TileAlbedo = Register(CreateTileAlbedo(TextureSize));
            TileNormals = Register(CreateNormalMapFromHeights(TextureSize, TileHeight, 6f, "Rendering 10 Tile Normals"));
            TileMask = Register(CreateTileMask(TextureSize));
            DetailAlbedo = Register(CreateDetailAlbedo(TextureSize));
            DetailNormals = Register(CreateNormalMapFromHeights(TextureSize, GrainHeight, 3f, "Rendering 10 Detail Normals"));
            DetailMask = Register(CreateDetailMask(TextureSize));

            Material floor = CreateTileMaterial(new Vector2(2f, 1.5f));
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 0.5f), new Vector3(90f, 0f, 0f),
                new Vector3(8f, 6f, 1f), floor);
            Material objects = CreateTileMaterial(Vector2.one);
            BoxRenderer = CreateShape(PrimitiveType.Cube, new Vector3(-1.3f, 0.8f, 0.9f), new Vector3(0f, 25f, 0f),
                Vector3.one * 1.6f, objects);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(1.4f, 0.85f, 0.6f), Vector3.zero,
                Vector3.one * 1.7f, objects);

            ApplySettings();
        }

        Material CreateTileMaterial(Vector2 tiling)
        {
            Material created = CreateMaterial(Color.white, 0f, 1f);
            created.SetTexture(MainTexId, TileAlbedo);
            created.SetTextureScale(MainTexId, tiling);
            created.SetTextureScale("_DetailTex", tiling * 4f);
            created.SetFloat(BumpScaleId, 1f);
            created.SetFloat(DetailBumpScaleId, 1f);
            // なめらかさは、まとめた画像の A から読みます。
            MoreComplexityKeywords.SetSmoothnessSource(created, SmoothnessSource.Metallic);
            return created;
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

        // 今の設定を、画像とキーワード、光、環境光と映り込みへ書き込みます。
        public void ApplySettings()
        {
            if (FloorRenderer == null) return;
            foreach (Material material in materials)
            {
                SetReflectionMode(material, reflectionMode);
                MoreComplexityKeywords.SetTexture(material, "_NormalMap", useNormalMap ? TileNormals : null);
                MoreComplexityKeywords.SetTexture(material, "_MetallicMap", TileMask);
                MoreComplexityKeywords.SetTexture(material, "_OcclusionMap", useOcclusionMap ? TileMask : null);
                material.SetFloat(OcclusionStrengthId, occlusionStrength);
                MoreComplexityKeywords.SetTexture(material, "_DetailTex", useDetailAlbedo ? DetailAlbedo : null);
                MoreComplexityKeywords.SetTexture(material, "_DetailNormalMap", useDetailNormal ? DetailNormals : null);
                MoreComplexityKeywords.SetTexture(material, "_DetailMask", useDetailMask ? DetailMask : null);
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

        // 色と金属度となめらかさだけを決めたマテリアルを作ります。画像は白い地だけで、ほかの画像のキーワードは全部オフです。
        // このコンポーネントが破棄するときに片付けます。
        public Material CreateMaterial(Color tint, float metallic, float smoothness)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = "Rendering 10 Material" });
            materials.Add(created);
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in MoreComplexityKeywords.TextureKeywords) created.SetTexture(property, null);
            MoreComplexityKeywords.SyncTextureKeywords(created);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, metallic);
            created.SetFloat(SmoothnessId, smoothness);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            SetReflectionMode(created, reflectionMode);
            return created;
        }

        // ---- 画像 ----------------------------------------------------------------------------------------

        // タイルの縁までの距離（画素）です。0 が目地の真ん中です。
        public static float EdgeDistance(int x, int y)
        {
            int u = x % TilePixels, v = y % TilePixels;
            float dx = Mathf.Min(u, TilePixels - 1 - u) + 0.5f;
            float dy = Mathf.Min(v, TilePixels - 1 - v) + 0.5f;
            return Mathf.Min(dx, dy);
        }

        // タイルの真ん中にある、金属の丸い鋲です。
        public static bool IsStud(int x, int y)
        {
            float u = x % TilePixels + 0.5f - TilePixels * 0.5f, v = y % TilePixels + 0.5f - TilePixels * 0.5f;
            return u * u + v * v < 16f;
        }

        // 高さ：目地は 0、タイルの面は 1。縁から 4 画素かけて上がります。
        public static float TileHeight(int x, int y) => Mathf.SmoothStep(0f, 1f, Mathf.Clamp01((EdgeDistance(x, y) - 1f) / 4f));

        // くぼみの暗さ（遮蔽）：目地の奥は 0.2、縁から 7 画素離れると 1（暗くしない）。
        public static float TileOcclusion(int x, int y) => Mathf.Lerp(0.2f, 1f, Mathf.SmoothStep(0f, 1f, Mathf.Clamp01(EdgeDistance(x, y) / 7f)));

        // 細部を付けるタイルかどうか（市松模様）です。
        public static bool IsDetailTile(int x, int y) => (x / TilePixels + y / TilePixels) % 2 == 0;

        // 細かいざらつきの高さです（4 画素ごとの点の並び）。
        public static float GrainHeight(int x, int y)
        {
            float u = (x % 4) - 1.5f, v = (y % 4) - 1.5f;
            return Mathf.Clamp01(1f - (u * u + v * v) / 4.5f) * (0.5f + 0.5f * Hash(x / 4, y / 4, 7));
        }

        static float Hash(int x, int y, int seed)
        {
            uint h = (uint)(x * 374761393 + y * 668265263 + seed * 2147483647);
            h = (h ^ (h >> 13)) * 1274126177u;
            return (h ^ (h >> 16)) / (float)uint.MaxValue;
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

        // タイルの色：タイルごとに少し違う砂色、目地は灰色、鋲は銀色です。
        public static Texture2D CreateTileAlbedo(int size) =>
            Fill(NewTexture(size, "Rendering 10 Tile Albedo", false), (x, y) =>
            {
                if (IsStud(x, y)) return new Color(0.82f, 0.82f, 0.85f, 1f);
                float tile = Hash(x / TilePixels, y / TilePixels, 5);
                Color face = Color.Lerp(new Color(0.78f, 0.62f, 0.45f), new Color(0.86f, 0.76f, 0.62f), tile);
                return Color.Lerp(new Color(0.45f, 0.45f, 0.46f), face, TileHeight(x, y));
            });

        // まとめた画像：R 金属度（鋲だけ 1）、G 遮蔽、A なめらかさ（鋲 0.9、タイル 0.55、目地 0.1）。
        // 色ではなくデータなので linear: true で作ります。
        public static Texture2D CreateTileMask(int size) =>
            Fill(NewTexture(size, "Rendering 10 Tile Mask", true), (x, y) =>
            {
                bool stud = IsStud(x, y);
                float smoothness = stud ? 0.9f : Mathf.Lerp(0.1f, 0.55f, TileHeight(x, y));
                return new Color(stud ? 1f : 0f, TileOcclusion(x, y), 0f, smoothness);
            });

        // 細部の色：灰色 0.5 のまわりで揺れるざらつきです。色の画像なので sRGB で作ります。
        public static Texture2D CreateDetailAlbedo(int size) =>
            Fill(NewTexture(size, "Rendering 10 Detail Albedo", false), (x, y) =>
            {
                float value = (128f + 70f * (Hash(x, y, 11) - 0.5f) - 30f * GrainHeight(x, y) + 10f) / 255f;
                return new Color(value, value, value, 1f);
            });

        // 細部マスク：市松模様のタイルだけ A を 1 にします。RGB にも同じ値を入れて、目で見て分かるようにします。
        public static Texture2D CreateDetailMask(int size) =>
            Fill(NewTexture(size, "Rendering 10 Detail Mask", true), (x, y) =>
            {
                float mask = IsDetailTile(x, y) ? 1f : 0f;
                return new Color(mask, mask, mask, mask);
            });

        // −1〜1 の向きを 0〜1 の色に詰めます。A は 1 にします（第6回と同じ）。
        public static Color EncodeNormal(Vector3 normal) =>
            new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f);

        // 高さの中心差分から法線の画像を作ります（第6回と同じ計算）。
        public static Texture2D CreateNormalMapFromHeights(int size, Func<int, int, float> height, float strength, string textureName)
        {
            float H(int x, int y) => height((x + size) % size, (y + size) % size);
            return Fill(NewTexture(size, textureName, true), (x, y) =>
            {
                float du = (H(x - 1, y) - H(x + 1, y)) * 0.5f * strength;
                float dv = (H(x, y - 1) - H(x, y + 1)) * 0.5f * strength;
                return EncodeNormal(new Vector3(du, dv, 1f).normalized);
            });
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
                name = "Rendering 10 Sky",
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
