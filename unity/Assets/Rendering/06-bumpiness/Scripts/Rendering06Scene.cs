// Adapted from Jasper Flick, Catlike Coding Rendering 6. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Bumpiness
{
    public enum BumpMode
    {
        NormalMap = 0,
        HeightMap = 1,
        DetailNormal = 2,
        Flat = 3,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、タイル模様のでこぼこを付けた球・板・鏡に映した球を描きます。
    public sealed class Rendering06Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/06 Bumpiness";

        static readonly string[] ModeKeywords =
        {
            "_BUMPMODE_NORMALMAP", "_BUMPMODE_HEIGHTMAP", "_BUMPMODE_DETAILNORMAL", "_BUMPMODE_FLAT",
        };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        static readonly int DetailTexId = Shader.PropertyToID("_DetailTex");
        static readonly int DetailNormalMapId = Shader.PropertyToID("_DetailNormalMap");
        static readonly int DetailBumpScaleId = Shader.PropertyToID("_DetailBumpScale");
        static readonly int HeightMapId = Shader.PropertyToID("_HeightMap");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int BumpModeId = Shader.PropertyToID("_BumpMode");

        public BumpMode bumpMode = BumpMode.DetailNormal;
        public Color tint = new Color(0.9f, 0.78f, 0.62f, 1f);
        [Range(0f, 3f)] public float bumpScale = 1f;
        [Range(0f, 3f)] public float detailBumpScale = 0.6f;
        [Range(1f, 16f)] public float detailTiling = 4f;
        [Range(0f, 1f)] public float metallic = 0f;
        [Range(0f, 1f)] public float smoothness = 0.35f;
        // 平行光の回転（オイラー角）。低い角度から当てると、でこぼこがよく見えます。
        public Vector3 lightDirection = new Vector3(28f, 40f, 0f);
        public Color ambientColor = new Color(0.16f, 0.17f, 0.2f, 1f);
        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        bool savedAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Renderer SphereRenderer { get; private set; }
        public Renderer BoardRenderer { get; private set; }
        public Renderer MirroredRenderer { get; private set; }
        public Material SurfaceMaterial { get; private set; }
        public Texture2D HeightMap { get; private set; }
        public Texture2D NormalMap { get; private set; }
        public Texture2D DetailAlbedo { get; private set; }
        public Texture2D DetailNormalMap { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && SurfaceMaterial != null) ApplySettings();
        }

        public static Rendering06Scene Create(BumpMode mode = BumpMode.DetailNormal)
        {
            var root = new GameObject("Rendering 06");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering06Scene>();
            scene.bumpMode = mode;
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
            cameraObject.transform.localPosition = new Vector3(0f, 1.3f, -9.5f);
            cameraObject.transform.localRotation = Quaternion.Euler(4f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 40f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.None;
            RenderSettings.sun = MainLight;

            HeightMap = Register(CreateHeightTexture(128, TileHeight, "Rendering 06 Heights", true));
            NormalMap = Register(CreateNormalMapFromHeights(HeightMap, 1f, "Rendering 06 Normals"));
            DetailAlbedo = Register(CreateDetailAlbedo(64));
            Texture2D detailHeights = CreateHeightTexture(64, DotHeight, "Rendering 06 Detail Heights", false);
            DetailNormalMap = Register(CreateNormalMapFromHeights(detailHeights, 1f, "Rendering 06 Detail Normals"));
            DestroyResource(detailHeights);

            SurfaceMaterial = CreateMaterial(bumpMode);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(-2.3f, 1.2f, 0f), Vector3.zero, Vector3.one * 1.7f);
            BoardRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 1.2f, 0.2f), new Vector3(0f, 0f, 0f), Vector3.one * 1.8f);
            // X だけ −1 倍した、鏡に映したような球です。従法線の向きを GetOddNegativeScale() で直します。
            MirroredRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(2.3f, 1.2f, 0f), Vector3.zero,
                new Vector3(-1.7f, 1.7f, 1.7f));
            ApplySettings();
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            shape.AddComponent<TangentSpaceVisualizer>();
            var shapeRenderer = shape.GetComponent<Renderer>();
            shapeRenderer.sharedMaterial = SurfaceMaterial;
            return shapeRenderer;
        }

        // 今の設定を、マテリアルと光と環境光へ書き込みます。
        public void ApplySettings()
        {
            if (SurfaceMaterial == null) return;
            SurfaceMaterial.SetColor(TintId, tint);
            SurfaceMaterial.SetFloat(BumpScaleId, bumpScale);
            SurfaceMaterial.SetFloat(DetailBumpScaleId, detailBumpScale);
            SurfaceMaterial.SetTextureScale(DetailTexId, Vector2.one * detailTiling);
            SurfaceMaterial.SetFloat(MetallicId, metallic);
            SurfaceMaterial.SetFloat(SmoothnessId, smoothness);
            SetBumpMode(SurfaceMaterial, bumpMode);

            MainLight.transform.localRotation = Quaternion.Euler(lightDirection);
            MainLight.color = Color.white;
            MainLight.intensity = 1.1f;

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

        public static void SetBumpMode(Material target, BumpMode mode)
        {
            target.SetFloat(BumpModeId, (float)mode);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(ModeKeywords[i]);
                else target.DisableKeyword(ModeKeywords[i]);
            }
        }

        // 自作の画像をすべて設定したマテリアルを作ります。このコンポーネントが破棄するときに片付けます。
        public Material CreateMaterial(BumpMode mode)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = "Rendering 06 Material" });
            created.SetTexture(MainTexId, Register(CreateTileAlbedo(128)));
            created.SetTexture(NormalMapId, NormalMap);
            created.SetTexture(HeightMapId, HeightMap);
            created.SetTexture(DetailTexId, DetailAlbedo);
            created.SetTexture(DetailNormalMapId, DetailNormalMap);
            SetBumpMode(created, mode);
            return created;
        }

        // 16 画素ごとのタイル。縁の 3 画素ほどが斜面になり、溝は高さ 0、タイルの上は高さ 1 です。
        public static float TileHeight(int x, int y)
        {
            const int cell = 16;
            float lx = x % cell + 0.5f, ly = y % cell + 0.5f;
            float edge = Mathf.Min(Mathf.Min(lx, cell - lx), Mathf.Min(ly, cell - ly));
            return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(1f, 4.5f, edge));
        }

        // 8 画素ごとの小さな丸い粒です（細部の法線用）。
        public static float DotHeight(int x, int y)
        {
            const int cell = 8;
            float dx = x % cell + 0.5f - cell * 0.5f, dy = y % cell + 0.5f - cell * 0.5f;
            float radius = Mathf.Sqrt(dx * dx + dy * dy);
            return 1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(1f, 3.2f, radius));
        }

        // 高さの画像を作ります。高さは色ではなくデータなので linear: true で作ります。
        public static Texture2D CreateHeightTexture(int size, Func<int, int, float> height, string textureName, bool mipChain)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, mipChain, true)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = mipChain ? FilterMode.Trilinear : FilterMode.Bilinear,
            };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float h = Mathf.Clamp01(height(x, y));
                    pixels[y * size + x] = new Color(h, h, h, 1f);
                }
            }
            created.SetPixels(pixels);
            created.Apply(mipChain);
            return created;
        }

        // −1〜1 の向きを 0〜1 の色に詰めます。A は 1 にします。
        // URP の UnpackNormalScale は (1, y, 0, x) の DXT5nm にも (x, y, z, 1) にも合うよう、x = R × A で読むためです。
        public static Color EncodeNormal(Vector3 normal) =>
            new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f);

        // シェーダーの中心差分と同じ計算で、高さの画像から法線の画像を前もって作ります。
        public static Texture2D CreateNormalMapFromHeights(Texture2D heights, float strength, string textureName)
        {
            int width = heights.width, heightCount = heights.height;
            Color[] source = heights.GetPixels();
            float H(int x, int y) => source[((y + heightCount) % heightCount) * width + (x + width) % width].r;
            var created = new Texture2D(width, heightCount, TextureFormat.RGBA32, heights.mipmapCount > 1, true)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = heights.filterMode,
            };
            var pixels = new Color[width * heightCount];
            for (int y = 0; y < heightCount; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    // 半画素ずらして読んだ値の差は、隣り合う画素の差の半分になります。
                    float du = (H(x - 1, y) - H(x + 1, y)) * 0.5f * strength;
                    float dv = (H(x, y - 1) - H(x, y + 1)) * 0.5f * strength;
                    pixels[y * width + x] = EncodeNormal(new Vector3(du, dv, 1f).normalized);
                }
            }
            created.SetPixels(pixels);
            created.Apply(heights.mipmapCount > 1);
            return created;
        }

        // タイルごとに少しだけ明るさの違う地の色です。
        static Texture2D CreateTileAlbedo(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 06 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    int tile = (x / 16 * 7 + y / 16 * 13) % 5;
                    byte value = (byte)(TileHeight(x, y) < 0.2f ? 150 : 215 + tile * 10);
                    pixels[y * size + x] = new Color32(value, value, value, 255);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 灰色 0.5 のまわりで少しだけ揺れる、細部の色の画像です。
        static Texture2D CreateDetailAlbedo(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 06 Detail Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    byte value = (byte)(128 + 14 * (1f - DotHeight(x, y)) - 7);
                    pixels[y * size + x] = new Color32(value, value, value, 255);
                }
            }
            created.SetPixels32(pixels);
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
