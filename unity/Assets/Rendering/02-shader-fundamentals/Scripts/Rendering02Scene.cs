// Adapted from Jasper Flick, Catlike Coding Rendering 2. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.ShaderFundamentals
{
    public enum DebugMode
    {
        Texture = 0,
        UV = 1,
        LocalPos = 2,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、Quad と Sphere を自作シェーダーで描きます。
    public sealed class Rendering02Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/02 My First Shader";

        // 4 象限の色。左下・右下・左上・右上の順です。
        public static readonly Color32 BottomLeft = new Color32(225, 70, 70, 255);
        public static readonly Color32 BottomRight = new Color32(60, 180, 90, 255);
        public static readonly Color32 TopLeft = new Color32(60, 110, 225, 255);
        public static readonly Color32 TopRight = new Color32(240, 200, 50, 255);

        static readonly Color32 Border = new Color32(20, 24, 36, 255);
        static readonly Color32 Marker = new Color32(250, 250, 250, 255);
        static readonly string[] ModeKeywords = { "_DEBUGMODE_TEXTURE", "_DEBUGMODE_UV", "_DEBUGMODE_LOCALPOS" };
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");

        public Color tint = Color.white;
        public Vector2 tiling = Vector2.one;
        public Vector2 offset = Vector2.zero;
        public DebugMode debugMode = DebugMode.Texture;
        public TextureWrapMode wrapMode = TextureWrapMode.Repeat;
        public FilterMode filterMode = FilterMode.Bilinear;
        [Range(1, 16)] public int anisoLevel = 1;
        // 指定すると自作の代わりに使います。こちらで作った物ではないので破棄しません。
        public Texture2D texture;
        public Material material;
        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        Texture2D ownedTexture;
        Material ownedMaterial;

        public Renderer QuadRenderer { get; private set; }
        public Renderer SphereRenderer { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Material SurfaceMaterial { get; private set; }
        public Texture2D SurfaceTexture { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        // 再生中に Inspector の値を変えたら、自分で作ったマテリアルへ反映します。
        void OnValidate()
        {
            if (Application.isPlaying && ownedMaterial != null) ApplySettings();
        }

        public static Rendering02Scene Create(DebugMode debugMode = DebugMode.Texture, Vector2? tiling = null,
            Vector2? offset = null, Texture2D texture = null, Material material = null)
        {
            var root = new GameObject("Rendering 02");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering02Scene>();
            scene.debugMode = debugMode;
            scene.tiling = tiling ?? Vector2.one;
            scene.offset = offset ?? Vector2.zero;
            scene.texture = texture;
            scene.material = material;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (QuadRenderer != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 0f, -7f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 32f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            if (material != null)
            {
                SurfaceMaterial = material;
                SurfaceTexture = material.mainTexture as Texture2D;
            }
            else
            {
                SurfaceTexture = texture != null ? texture : ownedTexture = CreatePatternTexture();
                SurfaceMaterial = ownedMaterial =
                    CreateMaterial(tint, SurfaceTexture, tiling, offset, debugMode);
                ApplySettings();
            }

            QuadRenderer = CreateShape(PrimitiveType.Quad, new Vector3(-1.15f, 0f, 0f), 2f);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(1.15f, 0f, 0f), 2f);
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, float size)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localScale = Vector3.one * size;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            shapeRenderer.sharedMaterial = SurfaceMaterial;
            return shapeRenderer;
        }

        // 今の設定を、自分で作ったマテリアルへ書き込みます。渡されたマテリアルは変えません。
        public void ApplySettings()
        {
            if (ownedMaterial == null) return;
            // Texture 欄が空なら自作の画像を使います（途中で空にした場合は、ここで作ります）。
            if (texture == null && ownedTexture == null) ownedTexture = CreatePatternTexture();
            Texture2D activeTexture = texture != null ? texture : ownedTexture;
            SurfaceTexture = activeTexture;
            ownedMaterial.SetTexture(MainTexId, activeTexture);
            ownedMaterial.SetColor("_Tint", tint);
            ownedMaterial.SetTextureScale("_MainTex", tiling);
            ownedMaterial.SetTextureOffset("_MainTex", offset);
            SetDebugMode(ownedMaterial, debugMode);
            // 外から渡されたテクスチャの設定は書き換えません。
            if (texture != null) return;
            ownedTexture.wrapMode = wrapMode;
            ownedTexture.filterMode = filterMode;
            ownedTexture.anisoLevel = anisoLevel;
        }

        // キーワードを 1 つだけ有効にすると、シェーダーの #if の行き先が切り替わります。
        public static void SetDebugMode(Material target, DebugMode mode)
        {
            target.SetFloat("_DebugMode", (float)mode);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(ModeKeywords[i]);
                else target.DisableKeyword(ModeKeywords[i]);
            }
        }

        // 作ったマテリアルは、このコンポーネントが破棄するときに一緒に片付けます。
        public Material CreateMaterial(Color tint, Texture2D tex, Vector2 tiling, Vector2 offset, DebugMode mode)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = "Rendering 02 Material" };
            owned.Add(created);
            created.SetColor("_Tint", tint);
            created.SetTexture("_MainTex", tex);
            created.SetTextureScale("_MainTex", tiling);
            created.SetTextureOffset("_MainTex", offset);
            SetDebugMode(created, mode);
            return created;
        }

        // 4 象限を鮮やかな色で塗り、境界線と向きが分かる目印を描いた画像を作ります。
        public Texture2D CreatePatternTexture(int size = 256)
        {
            size = Mathf.Max(8, size);
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 02 Pattern",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Bilinear,
            };
            owned.Add(created);

            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    // 256×256 を基準にした座標へ直してから、どこを塗るか決めます。
                    pixels[y * size + x] = PatternColor(x * 256 / size, y * 256 / size);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        static Color32 PatternColor(int x, int y)
        {
            // 象限の境目の十字線。外周には描かないので、Clamp では端の象限の色が伸びます。
            if ((x >= 126 && x <= 129) || (y >= 126 && y <= 129)) return Border;
            int localX = x % 128, localY = y % 128;
            // 各象限の左下から右上へ向かう短い斜め線。中央の色は残します。
            if (localX >= 12 && localX <= 40 && Mathf.Abs(localX - localY) <= 3) return Marker;
            // 左上の象限だけに F の字を置き、左右や上下の反転が分かるようにします。
            if (x < 128 && y >= 128 &&
                ((localX >= 86 && localX <= 94 && localY >= 80 && localY <= 118) ||
                 (localX >= 86 && localX <= 114 && localY >= 110 && localY <= 118) ||
                 (localX >= 86 && localX <= 108 && localY >= 96 && localY <= 103)))
            {
                return Marker;
            }
            return y < 128
                ? (x < 128 ? BottomLeft : BottomRight)
                : (x < 128 ? TopLeft : TopRight);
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
