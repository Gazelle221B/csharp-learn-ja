// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.AdvancedRendering.SurfaceDisplacement
{
    // 係数の決め方です。数字はシェーダーの _Tessellation の値（KeywordEnum の並び順）と同じです。
    public enum TessellationMode
    {
        Uniform = 0,
        Edge = 1,
    }

    // 高さの画像で頂点を動かす（変位）場面です。10 × 10 の板（Unity の Plane）を、丸いこぶの並んだ高さの画像で持ち上げます。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・板を作ります。
    // Play 中にインスペクターで、変位の強さ・辺の長さ・視界の外を捨てるかどうかを変えて、形と影の変わり方を見ます。
    public sealed class AdvancedRendering03Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/AdvancedRendering/03 Surface Displacement";
        public const string CullingKeyword = "_TESSELLATION_CULLING";
        public const int TextureSize = 128;
        public const int BumpsPerTexture = 4;

        public static readonly int TintId = Shader.PropertyToID("_Tint");
        public static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        public static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        public static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        public static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        public static readonly int ParallaxMapId = Shader.PropertyToID("_ParallaxMap");
        public static readonly int ParallaxStrengthId = Shader.PropertyToID("_ParallaxStrength");
        public static readonly int TessellationModeId = Shader.PropertyToID("_Tessellation");
        public static readonly int TessellationUniformId = Shader.PropertyToID("_TessellationUniform");
        public static readonly int TessellationEdgeLengthId = Shader.PropertyToID("_TessellationEdgeLength");
        public static readonly int TessellationCullingId = Shader.PropertyToID("_TessellationCulling");
        public static readonly int TessellationCullingBiasId = Shader.PropertyToID("_TessellationCullingBias");

        public static readonly string[] ModeKeywords = { "_TESSELLATION_UNIFORM", "_TESSELLATION_EDGE" };

        public static readonly Vector3 LightEuler = new Vector3(35f, -40f, 0f);

        [Header("Displacement")]
        // 高さ 0 と高さ 1 の差を、物の座標で何にするかです。板の Plane は 1 目盛りが 1 なので、そのまま距離です。
        [Range(0f, 1f)] public float displacementStrength = 0.4f;

        [Header("Tessellation")]
        public TessellationMode mode = TessellationMode.Edge;
        [Range(1f, 64f)] public float uniform = 8f;
        [Range(5f, 100f)] public float edgeLength = 12f;
        // 視界の外の三角形を捨てるかどうかです。捨てても、見える絵は変わらないはずです。
        public bool culling = true;

        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        Camera viewCamera;
        Light mainLight;
        Material material;
        GameObject plane;

        public Camera ViewCamera => viewCamera;
        public Light MainLight => mainLight;
        public Material Material => material;
        public GameObject Plane => plane;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            ApplySettings();
        }

        public void Build()
        {
            if (material != null) return;
            if (!SystemInfo.supportsTessellationShaders)
            {
                Debug.LogWarning("この環境はテッセレーションに対応していません。このシェーダーは描けません（ピンク色になります）。");
            }

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.8f, -5.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(22f, 0f, 0f);
            viewCamera = cameraObject.GetComponent<Camera>();
            viewCamera.fieldOfView = 50f;
            viewCamera.nearClipPlane = 0.1f;
            viewCamera.farClipPlane = 60f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            Texture2D heights = Register(CreateHeightTexture(TextureSize, BumpHeight, "Advanced Rendering 3 Heights"));
            // 法線マップは、高さの画像のとなり同士の差から作ります。強さは _BumpScale で後から合わせます。
            Texture2D normals = Register(CreateNormalMapFromHeights(heights, 1f, "Advanced Rendering 3 Normals"));
            material = Register(NewMaterial(shader != null ? shader : Shader.Find(ShaderName), "Surface Displacement",
                new Color(0.78f, 0.66f, 0.5f)));
            material.SetTexture(ParallaxMapId, heights);
            material.SetTexture(NormalMapId, normals);

            plane = GameObject.CreatePrimitive(PrimitiveType.Plane);
            plane.name = "Displaced Plane";
            plane.transform.SetParent(transform, false);
            plane.transform.localScale = new Vector3(0.8f, 1f, 0.8f);
            DestroyResource(plane.GetComponent<Collider>());
            plane.GetComponent<Renderer>().sharedMaterial = material;

            ApplySettings();
        }

        // インスペクターの値を、マテリアルに入れます。Play 中は毎フレーム呼びます。
        public void ApplySettings()
        {
            if (material == null) return;
            material.SetFloat(ParallaxStrengthId, displacementStrength);
            // 板は 8 × 8 で、画像1枚に こぶ が 4 × 4 個です。高さの差と幅の比から、法線マップの強さを合わせます。
            material.SetFloat(BumpScaleId, displacementStrength * TextureSize / (10f * plane.transform.localScale.x));
            SetMode(material, mode);
            material.SetFloat(TessellationUniformId, uniform);
            material.SetFloat(TessellationEdgeLengthId, edgeLength);
            SetCulling(material, culling);
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 画像のない、色だけのマテリアルを作ります。変位 0、係数 1、Uniform、視界の外を捨てる（余白 0.5）から始めます。
        // テストと撮影もこの関数で作ります（消すのは呼んだ側です）。
        public static Material NewMaterial(Shader found, string objectName, Color tint)
        {
            if (found == null)
            {
                throw new InvalidOperationException($"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = objectName };
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.3f);
            created.SetFloat(BumpScaleId, 1f);
            created.SetFloat(ParallaxStrengthId, 0f);
            created.SetFloat(TessellationUniformId, 1f);
            created.SetFloat(TessellationEdgeLengthId, 50f);
            created.SetFloat(TessellationCullingBiasId, 0.5f);
            SetMode(created, TessellationMode.Uniform);
            SetCulling(created, true);
            return created;
        }

        // KeywordEnum の欄は、インスペクターで変えたときにだけ Unity がキーワードを合わせます。
        // スクリプトから変えるときは、欄の値と、選んだ選択肢のキーワードだけをオンにします。
        public static void SetMode(Material material, TessellationMode value)
        {
            material.SetFloat(TessellationModeId, (int)value);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)value) material.EnableKeyword(ModeKeywords[i]);
                else material.DisableKeyword(ModeKeywords[i]);
            }
        }

        // Toggle の欄も同じで、欄の値とキーワードの両方を変えます。
        public static void SetCulling(Material material, bool enabled)
        {
            material.SetFloat(TessellationCullingId, enabled ? 1f : 0f);
            if (enabled) material.EnableKeyword(CullingKeyword);
            else material.DisableKeyword(CullingKeyword);
        }

        // ---- 画像を作る関数（Rendering 第6回・第20回と同じ考え方） --------------------------------------

        // 1枚に 4 × 4 個の丸いこぶです。こぶの外は 0.5（動かさない）、こぶの頂上は 1 です。
        public static float BumpHeight(int x, int y)
        {
            const float cell = TextureSize / (float)BumpsPerTexture;
            float lx = (x + 0.5f) % cell - cell * 0.5f, ly = (y + 0.5f) % cell - cell * 0.5f;
            float r = Mathf.Sqrt(lx * lx + ly * ly) / (cell * 0.42f);
            float bump = r < 1f ? 0.5f + 0.5f * Mathf.Cos(r * Mathf.PI) : 0f;
            return 0.5f + 0.5f * bump;
        }

        // 高さの画像を作ります。高さは色ではなくデータなので linear: true で作ります。
        // 頂点のプログラムは一番細かい段（ミップマップ 0）だけを読むので、段は作りません。
        public static Texture2D CreateHeightTexture(int size, Func<int, int, float> height, string textureName)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, false, true)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Bilinear,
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
            created.Apply(false);
            return created;
        }

        public static Color EncodeNormal(Vector3 normal) =>
            new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f);

        // 高さの画像の、となり同士の差から傾きを求めて、法線の画像を作ります（Rendering 第6回と同じ中心差分）。
        public static Texture2D CreateNormalMapFromHeights(Texture2D heights, float strength, string textureName)
        {
            int width = heights.width, heightCount = heights.height;
            Color[] source = heights.GetPixels();
            float H(int x, int y) => source[((y + heightCount) % heightCount) * width + (x + width) % width].r;
            var created = new Texture2D(width, heightCount, TextureFormat.RGBA32, true, true)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color[width * heightCount];
            for (int y = 0; y < heightCount; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    float du = (H(x - 1, y) - H(x + 1, y)) * 0.5f * strength;
                    float dv = (H(x, y - 1) - H(x, y + 1)) * 0.5f * strength;
                    pixels[y * width + x] = EncodeNormal(new Vector3(du, dv, 1f).normalized);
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
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
