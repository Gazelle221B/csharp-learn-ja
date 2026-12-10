// Adapted from Jasper Flick, Catlike Coding Rendering 3. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.CombiningTextures
{
    public enum CombineMode
    {
        Detail = 0,
        Splatting = 1,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、床と球に「細部の重ね合わせ」か「4 枚の塗り分け」を描きます。
    public sealed class Rendering03Scene : MonoBehaviour
    {
        public const string DetailShaderName = "Custom/Rendering/03 Textured With Detail";
        public const string SplattingShaderName = "Custom/Rendering/03 Texture Splatting";

        // 4 枚の模様の地の色です。Splat Map の R・G・B・黒の場所に、この順で現れます。
        public static readonly Color32[] TileColors =
        {
            new Color32(92, 168, 70, 255),   // 1: 草（R）
            new Color32(222, 190, 120, 255), // 2: 砂（G）
            new Color32(60, 130, 210, 255),  // 3: 水（B）
            new Color32(120, 100, 96, 255),  // 4: 岩（黒）
        };

        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int DetailTexId = Shader.PropertyToID("_DetailTex");
        static readonly int[] TileIds =
        {
            Shader.PropertyToID("_Texture1"), Shader.PropertyToID("_Texture2"),
            Shader.PropertyToID("_Texture3"), Shader.PropertyToID("_Texture4"),
        };

        public CombineMode mode = CombineMode.Detail;
        public Color tint = Color.white;
        public Vector2 mainTiling = Vector2.one;
        public Vector2 detailTiling = new Vector2(10f, 10f);
        // 小さいミップマップほど細部を中立の灰色 (0.5) に近づけ、遠くのちらつきを消します。
        public bool fadeDetailMip = true;
        public Vector2 splatTiling = new Vector2(6f, 6f);
        // 指定すると自作の代わりに使います。こちらで作った物ではないので、書き換えも破棄もしません。
        public Texture2D mainTexture;
        public Texture2D detailTexture;
        public Texture2D splatMapTexture;
        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader detailShader;
        public Shader splattingShader;

        readonly List<Object> owned = new List<Object>();
        readonly Texture2D[] ownedTiles = new Texture2D[4];
        Texture2D ownedMain;
        Texture2D ownedDetail;
        Texture2D ownedSplat;
        bool ownedDetailFaded;

        public Renderer FloorRenderer { get; private set; }
        public Renderer SphereRenderer { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Material DetailMaterial { get; private set; }
        public Material SplattingMaterial { get; private set; }
        public Material ActiveMaterial => mode == CombineMode.Detail ? DetailMaterial : SplattingMaterial;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        // 再生中に Inspector の値を変えたら、自分で作ったマテリアルへ反映します。
        void OnValidate()
        {
            if (Application.isPlaying && DetailMaterial != null) ApplySettings();
        }

        public static Rendering03Scene Create(CombineMode mode = CombineMode.Detail, Texture2D mainTexture = null,
            Texture2D detailTexture = null, Texture2D splatMapTexture = null)
        {
            var root = new GameObject("Rendering 03");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering03Scene>();
            scene.mode = mode;
            scene.mainTexture = mainTexture;
            scene.detailTexture = detailTexture;
            scene.splatMapTexture = splatMapTexture;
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
            cameraObject.transform.localPosition = new Vector3(0f, 2.4f, -6.2f);
            cameraObject.transform.localRotation = Quaternion.Euler(18f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 50f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            DetailMaterial = CreateDetailMaterial(null, null, tint, mainTiling, detailTiling);
            SplattingMaterial = CreateSplattingMaterial(null, null, splatTiling);

            // 床は遠くまで続くので、ミップマップの切り替わりが見えます。
            FloorRenderer = CreateShape(PrimitiveType.Quad, new Vector3(0f, 0f, 4f), new Vector3(90f, 0f, 0f), 16f);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 1.1f, 0.5f), Vector3.zero, 2.2f);
            ApplySettings();
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, Vector3 euler, float size)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = Vector3.one * size;
            DestroyResource(shape.GetComponent<Collider>());
            return shape.GetComponent<Renderer>();
        }

        // 今の設定を、自分で作った 2 つのマテリアルへ書き込みます。
        public void ApplySettings()
        {
            if (DetailMaterial == null || SplattingMaterial == null) return;

            // 欄が空なら自作の画像を使います（途中で空にした場合は、ここで作ります）。
            if (mainTexture == null && ownedMain == null) ownedMain = CreateMainTexture();
            if (detailTexture == null && ownedDetail == null)
            {
                ownedDetail = CreateDetailTexture(fade: fadeDetailMip);
                ownedDetailFaded = fadeDetailMip;
            }
            if (detailTexture == null && ownedDetailFaded != fadeDetailMip)
            {
                FillDetailTexture(ownedDetail, fadeDetailMip);
                ownedDetailFaded = fadeDetailMip;
            }
            if (splatMapTexture == null && ownedSplat == null) ownedSplat = CreateSplatMap();
            for (int i = 0; i < ownedTiles.Length; i++)
            {
                if (ownedTiles[i] == null) ownedTiles[i] = CreateTileTexture(i);
            }

            DetailMaterial.SetTexture(MainTexId, mainTexture != null ? mainTexture : ownedMain);
            DetailMaterial.SetTexture(DetailTexId, detailTexture != null ? detailTexture : ownedDetail);
            DetailMaterial.SetColor(TintId, tint);
            DetailMaterial.SetTextureScale(MainTexId, mainTiling);
            DetailMaterial.SetTextureScale(DetailTexId, detailTiling);

            SplattingMaterial.SetTexture(MainTexId, splatMapTexture != null ? splatMapTexture : ownedSplat);
            SplattingMaterial.SetTextureScale(MainTexId, splatTiling);
            for (int i = 0; i < ownedTiles.Length; i++) SplattingMaterial.SetTexture(TileIds[i], ownedTiles[i]);

            Material active = ActiveMaterial;
            if (FloorRenderer != null) FloorRenderer.sharedMaterial = active;
            if (SphereRenderer != null) SphereRenderer.sharedMaterial = active;
        }

        Shader FindShader(Shader assigned, string shaderName)
        {
            Shader found = assigned != null ? assigned : Shader.Find(shaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {shaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            return found;
        }

        // 作ったマテリアルは、このコンポーネントが破棄するときに一緒に片付けます。
        public Material CreateDetailMaterial(Texture2D main, Texture2D detail, Color tint, Vector2 mainTiling,
            Vector2 detailTiling)
        {
            var created = new Material(FindShader(detailShader, DetailShaderName)) { name = "Rendering 03 Detail" };
            owned.Add(created);
            created.SetColor(TintId, tint);
            if (main != null) created.SetTexture(MainTexId, main);
            if (detail != null) created.SetTexture(DetailTexId, detail);
            created.SetTextureScale(MainTexId, mainTiling);
            created.SetTextureScale(DetailTexId, detailTiling);
            return created;
        }

        public Material CreateSplattingMaterial(Texture2D splatMap, Texture2D[] tiles, Vector2 tiling)
        {
            var created = new Material(FindShader(splattingShader, SplattingShaderName)) { name = "Rendering 03 Splatting" };
            owned.Add(created);
            if (splatMap != null) created.SetTexture(MainTexId, splatMap);
            for (int i = 0; tiles != null && i < Mathf.Min(4, tiles.Length); i++) created.SetTexture(TileIds[i], tiles[i]);
            created.SetTextureScale(MainTexId, tiling);
            return created;
        }

        Texture2D NewTexture(string textureName, int size, bool mipChain, bool linear)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, mipChain, linear)
            {
                name = textureName,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = mipChain ? FilterMode.Trilinear : FilterMode.Bilinear,
                anisoLevel = mipChain ? 4 : 1,
            };
            owned.Add(created);
            return created;
        }

        // 元の画像：やわらかい色むらのある石畳です。
        public Texture2D CreateMainTexture(int size = 128)
        {
            Texture2D created = NewTexture("Rendering 03 Main", size, true, false);
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (float)x / size, v = (float)y / size;
                    int cell = Mathf.FloorToInt(u * 4f) + Mathf.FloorToInt(v * 4f) * 4;
                    float shade = 0.82f + 0.18f * Mathf.Sin(cell * 1.7f);
                    bool joint = Frac(u * 4f) < 0.04f || Frac(v * 4f) < 0.04f;
                    var color = new Color(0.86f, 0.62f, 0.42f) * (joint ? 0.55f : shade);
                    pixels[y * size + x] = (Color32)new Color(color.r, color.g, color.b, 1f);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 細部の画像：0.5 の灰色を中心に、暗い溝と明るい粒がある細かい模様です。
        public Texture2D CreateDetailTexture(int size = 64, bool fade = true)
        {
            Texture2D created = NewTexture("Rendering 03 Detail", size, true, false);
            FillDetailTexture(created, fade);
            return created;
        }

        // ミップマップを 1 段ずつ自分で縮め、fade が true なら小さい段ほど灰色 (128) へ寄せます。
        public static void FillDetailTexture(Texture2D target, bool fade)
        {
            int size = target.width;
            var level = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    float value = 0.5f;
                    if (Frac(u * 8f) < 0.18f || Frac(v * 8f) < 0.18f) value = 0.22f;
                    else if (Frac((u + v) * 8f + 0.5f) < 0.2f) value = 0.8f;
                    level[y * size + x] = new Color(value, value, value, 1f);
                }
            }

            int count = target.mipmapCount;
            int width = size;
            for (int mip = 0; mip < count; mip++)
            {
                if (mip > 0)
                {
                    // 2×2 画素の平均で半分の大きさにします。
                    int next = Mathf.Max(1, width / 2);
                    var smaller = new Color[next * next];
                    for (int y = 0; y < next; y++)
                    {
                        for (int x = 0; x < next; x++)
                        {
                            int x0 = Mathf.Min(width - 1, x * 2), y0 = Mathf.Min(width - 1, y * 2);
                            int x1 = Mathf.Min(width - 1, x0 + 1), y1 = Mathf.Min(width - 1, y0 + 1);
                            smaller[y * next + x] = (level[y0 * width + x0] + level[y0 * width + x1]
                                + level[y1 * width + x0] + level[y1 * width + x1]) * 0.25f;
                        }
                    }
                    level = smaller;
                    width = next;
                }

                float toGray = fade ? Mathf.Clamp01(mip / 3f) : 0f;
                var output = new Color32[width * width];
                for (int i = 0; i < output.Length; i++)
                {
                    float value = Mathf.Lerp(level[i].r, 128f / 255f, toGray);
                    output[i] = (Color32)new Color(value, value, value, 1f);
                }
                target.SetPixels32(output, mip);
            }
            target.Apply(false);
        }

        // Splat Map は色ではなく割合のデータなので、linear: true で作ります（sRGB 変換をしない）。
        // 左下が R、右下が G、左上が B、右上が黒（4 枚目）で、波打つ境目でなめらかに混ざります。
        public Texture2D CreateSplatMap(int size = 128)
        {
            Texture2D created = NewTexture("Rendering 03 Splat Map", size, false, true);
            created.wrapMode = TextureWrapMode.Clamp;
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    float borderU = 0.5f + 0.08f * Mathf.Sin(v * Mathf.PI * 4f);
                    float borderV = 0.5f + 0.08f * Mathf.Sin(u * Mathf.PI * 3f + 1f);
                    float right = Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(borderU - 0.05f, borderU + 0.05f, u));
                    float top = Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(borderV - 0.05f, borderV + 0.05f, v));
                    pixels[y * size + x] = (Color32)new Color(
                        (1f - right) * (1f - top), right * (1f - top), (1f - right) * top, 1f);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(false);
            return created;
        }

        // 4 枚の模様：草の点、砂の縞、水の波、岩の目地です。
        public Texture2D CreateTileTexture(int index, int size = 64)
        {
            Texture2D created = NewTexture($"Rendering 03 Texture {index + 1}", size, true, false);
            Color baseColor = TileColors[Mathf.Clamp(index, 0, 3)];
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    float shade = index switch
                    {
                        0 => Frac(u * 5f + v * 3f) < 0.15f && Frac(v * 5f) < 0.5f ? 1.25f : 1f,
                        1 => 0.9f + 0.12f * Mathf.Sin((v + 0.1f * Mathf.Sin(u * 6.283f)) * 25.13f),
                        2 => 0.88f + 0.18f * Mathf.Sin(u * 12.566f + Mathf.Sin(v * 6.283f) * 2f),
                        _ => Frac(v * 4f) < 0.08f || Frac(u * 2f + (Mathf.Floor(v * 4f) % 2f) * 0.5f) < 0.05f ? 0.55f : 1f,
                    };
                    Color color = baseColor * shade;
                    pixels[y * size + x] = (Color32)new Color(Mathf.Clamp01(color.r), Mathf.Clamp01(color.g),
                        Mathf.Clamp01(color.b), 1f);
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        static float Frac(float value) => value - Mathf.Floor(value);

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
