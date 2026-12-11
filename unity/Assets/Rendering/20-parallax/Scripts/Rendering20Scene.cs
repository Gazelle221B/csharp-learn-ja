// Adapted from Jasper Flick, Catlike Coding Rendering 20. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.Parallax
{
    // 平らな板に、高さの画像（タイルと溝）を貼って視差を試す場面です。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・板と、色・高さ・法線の画像を作ります。
    // Play 中にインスペクターで、強さ・ずらし方・回数・カメラの角度を変えて見比べます。
    public sealed class Rendering20Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/20 Parallax";
        public const string UrpLitShaderName = "Universal Render Pipeline/Lit";

        // 板の大きさと、カメラが板の中心から離れる距離です。テストと撮影も同じ値を使います。
        public const float SurfaceSize = 4f;
        public const float CameraDistance = 4.2f;
        public static readonly Vector3 LightEuler = new Vector3(50f, -30f, 0f);
        // 画像の大きさ（画素）と、1枚に並ぶタイルの数です。
        public const int TextureSize = 256;
        public const int TilesPerTexture = 4;
        // 法線の画像を作るときの傾きの倍率です。高さの差を何倍の傾きにするかです。
        public const float NormalStrength = 6f;

        public static readonly int TintId = Shader.PropertyToID("_Tint");
        public static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        public static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        public static readonly int ParallaxMapId = Shader.PropertyToID("_ParallaxMap");
        public static readonly int ParallaxStrengthId = Shader.PropertyToID("_ParallaxStrength");
        public static readonly int ParallaxBiasId = Shader.PropertyToID("_ParallaxBias");
        public static readonly int ParallaxStepsId = Shader.PropertyToID("_ParallaxSteps");
        public static readonly int DetailTexId = Shader.PropertyToID("_DetailTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        // URP の Lit の名前です（LitInput.hlsl と Lit.shader で確かめた名前）。
        public static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");
        public static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        public static readonly int BumpMapId = Shader.PropertyToID("_BumpMap");
        public static readonly int UrpParallaxId = Shader.PropertyToID("_Parallax");

        [Header("Parallax")]
        // UV をずらす量の大きさです（シェーダーの _ParallaxStrength）。
        [Range(0f, 0.1f)] public float strength = 0.05f;
        public ParallaxMethod method = ParallaxMethod.Offset;
        // 見る向きの z に足してから割る数です（Limited では使いません）。
        [Range(0f, 1f)] public float bias = 0.42f;
        // 光線を進める回数です（Raymarch・Interpolate・Search で使います）。
        [Range(1, 64)] public int steps = 10;
        // 細部の画像（細かい粒）も貼ります。視差では、細部の UV も同じだけずれます。
        public bool detail = true;
        // URP の Lit に差し替えて比べます。URP の Lit の視差は Offset（Bias 0.42）だけです。
        public bool useUrpLit;

        [Header("Camera")]
        // 板を見下ろす角度です。小さいほど斜めから見ます（視差の差がよく見えます）。
        [Range(10f, 90f)] public float cameraPitch = 35f;
        [Range(-180f, 180f)] public float cameraYaw = 0f;
        // オンなら、カメラが板のまわりをゆっくり回ります（1秒に何度か）。
        public float orbitSpeed = 0f;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        Material myMaterial;
        Material urpMaterial;
        Camera viewCamera;
        Light mainLight;
        Renderer surfaceRenderer;

        public Camera ViewCamera => viewCamera;
        public Light MainLight => mainLight;
        public Renderer SurfaceRenderer => surfaceRenderer;
        public Material MyMaterial => myMaterial;
        public Material UrpMaterial => urpMaterial;
        public Material CurrentMaterial => useUrpLit ? urpMaterial : myMaterial;
        public Texture2D AlbedoMap { get; private set; }
        public Texture2D HeightMap { get; private set; }
        public Texture2D NormalMap { get; private set; }
        public Texture2D DetailMap { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            if (orbitSpeed != 0f) cameraYaw = Mathf.Repeat(cameraYaw + orbitSpeed * Time.deltaTime + 180f, 360f) - 180f;
            ApplySettings();
        }

        public static Rendering20Scene Create()
        {
            var root = new GameObject("Rendering 20");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering20Scene>();
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (myMaterial != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            viewCamera = cameraObject.GetComponent<Camera>();
            viewCamera.fieldOfView = 60f;
            viewCamera.nearClipPlane = 0.1f;
            viewCamera.farClipPlane = 30f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            AlbedoMap = Register(CreateTileAlbedo(TextureSize));
            HeightMap = Register(CreateHeightTexture(TextureSize, TileHeight, "Rendering 20 Heights", true));
            NormalMap = Register(CreateNormalMapFromHeights(HeightMap, NormalStrength, "Rendering 20 Normals"));
            DetailMap = Register(CreateDetailAlbedo(64));

            myMaterial = Register(NewMaterial(shader != null ? shader : Shader.Find(ShaderName), "Parallax Surface"));
            myMaterial.SetTexture(MainTexId, AlbedoMap);
            ParallaxKeywords.SetTexture(myMaterial, "_NormalMap", NormalMap);
            ParallaxKeywords.SetTexture(myMaterial, "_ParallaxMap", HeightMap);
            myMaterial.SetTextureScale(DetailTexId, new Vector2(4f, 4f));
            urpMaterial = Register(CreateUrpMaterial("Parallax Surface (URP Lit)"));

            GameObject surface = GameObject.CreatePrimitive(PrimitiveType.Quad);
            surface.name = "Surface";
            surface.transform.SetParent(transform, false);
            // Quad は −Z を向いた板です。X 軸で 90° 回して、上（+Y）を向く床にします。
            surface.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            surface.transform.localScale = new Vector3(SurfaceSize, SurfaceSize, 1f);
            DestroyResource(surface.GetComponent<Collider>());
            surfaceRenderer = surface.GetComponent<Renderer>();

            ApplySettings();
        }

        // インスペクターの値を、マテリアルとカメラに入れます。Play 中は毎フレーム呼びます。
        public void ApplySettings()
        {
            if (myMaterial == null) return;
            myMaterial.SetFloat(ParallaxStrengthId, strength);
            myMaterial.SetFloat(ParallaxBiasId, bias);
            myMaterial.SetFloat(ParallaxStepsId, steps);
            if (ParallaxKeywords.GetParallaxMethod(myMaterial) != method) ParallaxKeywords.SetParallaxMethod(myMaterial, method);
            if ((myMaterial.GetTexture(DetailTexId) != null) != detail)
            {
                ParallaxKeywords.SetTexture(myMaterial, "_DetailTex", detail ? DetailMap : null);
            }
            urpMaterial.SetFloat(UrpParallaxId, strength);
            surfaceRenderer.sharedMaterial = CurrentMaterial;

            Quaternion orbit = Quaternion.Euler(cameraPitch, cameraYaw, 0f);
            viewCamera.transform.localPosition = orbit * new Vector3(0f, 0f, -CameraDistance);
            viewCamera.transform.localRotation = orbit;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 自分のシェーダーの、画像のない白い不透明なマテリアルを作ります。テストもこの関数で作ります（消すのは呼んだ側です）。
        public static Material NewMaterial(Shader found, string objectName)
        {
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = objectName };
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in ParallaxKeywords.TextureKeywords) created.SetTexture(property, null);
            ParallaxKeywords.SyncTextureKeywords(created);
            ParallaxKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            ParallaxKeywords.SetParallaxMethod(created, ParallaxMethod.Offset);
            created.SetColor(TintId, Color.white);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.3f);
            return created;
        }

        // URP の Lit で、同じ色・法線・高さの画像を使うマテリアルです。
        // Lit のキーワードは、インスペクターを通さないと付かないので、ここで付けます（_NORMALMAP と _PARALLAXMAP）。
        Material CreateUrpMaterial(string objectName)
        {
            Shader lit = Shader.Find(UrpLitShaderName);
            if (lit == null) throw new InvalidOperationException($"シェーダー {UrpLitShaderName} が見つかりません。");
            var created = new Material(lit) { name = objectName };
            created.SetColor(BaseColorId, Color.white);
            created.SetTexture(BaseMapId, AlbedoMap);
            created.SetTexture(BumpMapId, NormalMap);
            created.EnableKeyword("_NORMALMAP");
            created.SetTexture(ParallaxMapId, HeightMap);
            created.EnableKeyword("_PARALLAXMAP");
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.3f);
            return created;
        }

        // ---- 画像を作る関数（第6回と同じ考え方） ----------------------------------------------------------

        // 1枚に 4 × 4 のタイルです。溝は高さ 0、タイルの上は高さ 1 で、縁の 10 画素ほどが斜面です。
        // タイルの上は真ん中が少しだけ盛り上がっています（平らだと、ずれても見分けにくいため）。
        public static float TileHeight(int x, int y)
        {
            const int cell = TextureSize / TilesPerTexture;
            float lx = x % cell + 0.5f, ly = y % cell + 0.5f;
            float edge = Mathf.Min(Mathf.Min(lx, cell - lx), Mathf.Min(ly, cell - ly));
            float wall = Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(3f, 13f, edge));
            float dome = Mathf.InverseLerp(13f, cell * 0.5f, edge);
            return wall * (0.8f + 0.2f * dome);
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

        // −1〜1 の向きを 0〜1 の色に詰めます。A は 1 にします（第6回と同じ）。
        public static Color EncodeNormal(Vector3 normal) =>
            new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f);

        // 高さの画像の、となり同士の差から傾きを求めて、法線の画像を作ります（第6回と同じ中心差分）。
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
                    float du = (H(x - 1, y) - H(x + 1, y)) * 0.5f * strength;
                    float dv = (H(x, y - 1) - H(x, y + 1)) * 0.5f * strength;
                    pixels[y * width + x] = EncodeNormal(new Vector3(du, dv, 1f).normalized);
                }
            }
            created.SetPixels(pixels);
            created.Apply(heights.mipmapCount > 1);
            return created;
        }

        // タイルごとに少しずつ色の違う石と、暗い溝の色です。
        public static Texture2D CreateTileAlbedo(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 20 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            const int cell = TextureSize / TilesPerTexture;
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    int tile = (x / cell * 7 + y / cell * 13) % 5;
                    float h = TileHeight(x, y);
                    // 溝は暗い灰色、タイルは高さが上がるほど明るくなる、暖かい石の色です。
                    Color stone = new Color(0.72f + tile * 0.04f, 0.6f + tile * 0.03f, 0.48f + tile * 0.02f);
                    Color groove = new Color(0.22f, 0.21f, 0.2f);
                    pixels[y * size + x] = Color.Lerp(groove, stone, Mathf.SmoothStep(0f, 1f, h * 1.25f));
                }
            }
            created.SetPixels32(pixels);
            created.Apply(true);
            return created;
        }

        // 灰色 0.5 のまわりで少しだけ揺れる、細かい粒の細部の画像です（灰色 0.5 は「色を変えない」）。
        public static Texture2D CreateDetailAlbedo(int size)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 20 Detail Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    // 決まった式で作る、ばらばらに見える粒です（毎回同じ画像になります）。
                    int n = (x * 73856093) ^ (y * 19349663);
                    byte value = (byte)(116 + (n >> 5 & 31));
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
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
