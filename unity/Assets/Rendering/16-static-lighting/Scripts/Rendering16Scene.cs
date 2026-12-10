// Adapted from Jasper Flick, Catlike Coding Rendering 16. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.StaticLighting
{
    // 光を前もって焼く（ライトマップ）ための場面です。
    // 焼くのはエディターの仕事なので、メニューの「Rendering > 16 Static Lighting > Build and Bake Scene」で
    // この場面を作り、保存して焼きます（StaticLightingSceneBuilder）。焼いたシーンを開いて Play を押すと、下の切り替えを試せます。
    // 焼かずに空のゲームオブジェクトへ付けた場合も同じ物を並べますが、ライトマップがないので、光は環境光だけになります。
    public sealed class Rendering16Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/16 Static Lighting";
        public const string UrpLitShaderName = "Universal Render Pipeline/Lit";
        public const int TextureSize = 128;

        // 物の置き場所です。テストと撮影も同じ値を使います。y は高さ、床は y = 0 です。
        public static readonly Vector3 BoxPosition = new Vector3(-2f, 1f, 0f);
        public static readonly Vector3 BoxSize = new Vector3(1.6f, 2f, 1f);
        public static readonly Vector3 WallPosition = new Vector3(3f, 1f, 3f);
        public static readonly Vector3 WallSize = new Vector3(3f, 2f, 0.4f);
        public static readonly Vector3 EmitterPosition = new Vector3(-3.8f, 0.25f, -3.8f);
        public static readonly Vector3 TilePosition = new Vector3(2.5f, 0.01f, -3f);
        public const float TileSize = 2f;
        // 箱の影の中と、日なたです。どちらにもライトプローブを置き、動く球をこの2か所の間で動かします。
        public static readonly Vector3 ShadowProbePosition = new Vector3(-2f, 0.3f, 1.1f);
        public static readonly Vector3 LitProbePosition = new Vector3(0f, 0.3f, 1.1f);
        public const float SphereScale = 0.5f;
        // 光は上から 60° の角度で、奥（+Z）へ向かって差します。
        public static readonly Vector3 LightEuler = new Vector3(60f, 0f, 0f);
        public static readonly Color AmbientColor = new Color(0.12f, 0.12f, 0.14f, 1f);
        public static readonly Color WallColor = new Color(0.9f, 0.12f, 0.1f, 1f);
        public static readonly Color EmissionColor = new Color(0f, 2.5f, 0f, 1f);

        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        static readonly int BumpScaleId = Shader.PropertyToID("_BumpScale");
        static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");
        static readonly int BumpMapId = Shader.PropertyToID("_BumpMap");

        [Header("Try in Play mode")]
        // URP の Lit に差し替えて、自分のシェーダーと同じように焼いた光を読むか比べます。
        public bool useUrpLit;
        // オフにすると、方向つきのライトマップの「光が来る向き」の画像を外します。でこぼこの陰影が消えます。
        public bool directionalLightmaps = true;
        // 動く球を、箱の影の中に置くか、日なたに置くかです。
        public bool sphereInShadow = true;
        // オンなら、球が影と日なたの間を行き来します。
        public bool animateSphere;
        // 焼いた光源を消しても、焼いた光は画像に残っていることを確かめるための切り替えです。
        public bool lightEnabled = true;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        // 作った物は、保存したシーンにも残るように、シリアライズする欄に入れておきます。
        [SerializeField, HideInInspector] Light bakedLight;
        [SerializeField, HideInInspector] Renderer floorRenderer;
        [SerializeField, HideInInspector] Renderer boxRenderer;
        [SerializeField, HideInInspector] Renderer wallRenderer;
        [SerializeField, HideInInspector] Renderer emitterRenderer;
        [SerializeField, HideInInspector] Renderer tileRenderer;
        [SerializeField, HideInInspector] Renderer sphereRenderer;
        [SerializeField, HideInInspector] LightProbeGroup probeGroup;
        [SerializeField, HideInInspector] List<Renderer> renderers = new List<Renderer>();
        [SerializeField, HideInInspector] List<Material> myMaterials = new List<Material>();
        [SerializeField, HideInInspector] List<Material> urpMaterials = new List<Material>();

        readonly List<Object> owned = new List<Object>();
        LightmapData[] directionalMaps;
        // 入れ替えたライトマップの画像です。入れ替えた組は、シーンを閉じても Unity が外さないので、破棄するときに自分で外します。
        readonly HashSet<Texture2D> swappedMaps = new HashSet<Texture2D>();
        bool appliedUrp;
        bool appliedDirectional = true;

        public Light BakedLight => bakedLight;
        public Renderer FloorRenderer => floorRenderer;
        public Renderer BoxRenderer => boxRenderer;
        public Renderer WallRenderer => wallRenderer;
        public Renderer EmitterRenderer => emitterRenderer;
        public Renderer TileRenderer => tileRenderer;
        public Renderer SphereRenderer => sphereRenderer;
        public LightProbeGroup ProbeGroup => probeGroup;
        // 焼いた光を受け取る（Static にする）物です。動く球は入りません。
        public IReadOnlyList<Renderer> StaticRenderers => renderers;
        public IReadOnlyList<Material> MyMaterials => myMaterials;
        public IReadOnlyList<Material> UrpMaterials => urpMaterials;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            if (floorRenderer == null) return;
            if (animateSphere) sphereInShadow = Mathf.Repeat(Time.time, 4f) < 2f;
            ApplySettings();
        }

        public static Rendering16Scene Create()
        {
            var root = new GameObject("Rendering 16");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering16Scene>();
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (floorRenderer != null) return;

            var lightObject = new GameObject("Baked Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            bakedLight = lightObject.GetComponent<Light>();
            bakedLight.type = LightType.Directional;
            bakedLight.color = Color.white;
            bakedLight.intensity = 1f;
            bakedLight.shadows = LightShadows.Soft;
            // Baked は「焼くときだけ使う光」です。実行中の光と影の計算には加わりません（設定はエディターだけで変えられます）。
#if UNITY_EDITOR
            bakedLight.lightmapBakeType = LightmapBakeType.Baked;
#endif

            floorRenderer = CreateShape("Floor", PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f),
                new Vector3(10f, 10f, 1f), new Color(0.75f, 0.75f, 0.75f), 0.2f, true);
            boxRenderer = CreateShape("Box", PrimitiveType.Cube, BoxPosition, Vector3.zero, BoxSize,
                new Color(0.8f, 0.78f, 0.7f), 0.2f, true);
            wallRenderer = CreateShape("Red Wall", PrimitiveType.Cube, WallPosition, Vector3.zero, WallSize,
                WallColor, 0.2f, true);
            emitterRenderer = CreateShape("Green Emitter", PrimitiveType.Cube, EmitterPosition, Vector3.zero,
                Vector3.one * 0.5f, new Color(0.1f, 0.3f, 0.1f), 0.2f, true);
            SetEmission(emitterRenderer, EmissionColor);
            tileRenderer = CreateShape("Bumpy Tile", PrimitiveType.Quad, TilePosition, new Vector3(90f, 0f, 0f),
                new Vector3(TileSize, TileSize, 1f), new Color(0.75f, 0.75f, 0.75f), 0.2f, true);
            Texture2D bumps = Register(CreateBumpNormals(TextureSize));
            SetNormalMap(tileRenderer, bumps);

            sphereRenderer = CreateShape("Probe Sphere", PrimitiveType.Sphere, ShadowProbePosition, Vector3.zero,
                Vector3.one * SphereScale, new Color(0.8f, 0.8f, 0.8f), 0.2f, false);
            // 動く物は、近くのライトプローブの光を混ぜて受け取ります。
            sphereRenderer.lightProbeUsage = LightProbeUsage.BlendProbes;

            var probeObject = new GameObject("Light Probe Group", typeof(LightProbeGroup));
            probeObject.transform.SetParent(transform, false);
            probeGroup = probeObject.GetComponent<LightProbeGroup>();
#if UNITY_EDITOR
            probeGroup.probePositions = ProbePositions().ToArray();
#endif
            ApplySettings();
        }

        // 床の上に 2 段の格子で並べ、箱の中に入る点は外します。影の中と日なたには、球の中心と同じ位置にも置きます。
        public static List<Vector3> ProbePositions()
        {
            var positions = new List<Vector3> { ShadowProbePosition, LitProbePosition };
            var boxBounds = new Bounds(BoxPosition, BoxSize + Vector3.one * 0.2f);
            foreach (float y in new[] { 0.3f, 2.6f })
            {
                foreach (float z in new[] { -4.5f, -2.5f, -0.9f, 2.5f, 4.5f })
                {
                    foreach (float x in new[] { -4.5f, -3.2f, -0.8f, 1.2f, 3f, 4.5f })
                    {
                        var position = new Vector3(x, y, z);
                        if (!boxBounds.Contains(position)) positions.Add(position);
                    }
                }
            }
            return positions;
        }

        // 今の切り替えを、球の位置、光源、マテリアル、ライトマップの画像へ書き込みます。
        public void ApplySettings()
        {
            if (floorRenderer == null) return;
            sphereRenderer.transform.localPosition = sphereInShadow ? ShadowProbePosition : LitProbePosition;
            bakedLight.enabled = lightEnabled;
            if (appliedUrp != useUrpLit && urpMaterials.Count == renderers.Count + 1)
            {
                SwapMaterials(useUrpLit ? urpMaterials : myMaterials);
                appliedUrp = useUrpLit;
            }
            if (appliedDirectional != directionalLightmaps) SetDirectional(directionalLightmaps);
        }

        void SwapMaterials(List<Material> source)
        {
            for (int i = 0; i < renderers.Count; i++) renderers[i].sharedMaterial = source[i];
            sphereRenderer.sharedMaterial = source[renderers.Count];
        }

        // 方向つきのライトマップは、明るさの画像（lightmapColor）と、光がよく来る向きの画像（lightmapDir）の2枚です。
        // オフにするときは向きの画像を外した組に入れ替え、オンに戻すときに元の組を入れ直します。
        void SetDirectional(bool on)
        {
            if (!on)
            {
                directionalMaps = LightmapSettings.lightmaps;
                foreach (LightmapData data in directionalMaps) swappedMaps.Add(data.lightmapColor);
                var colorOnly = new LightmapData[directionalMaps.Length];
                for (int i = 0; i < colorOnly.Length; i++)
                {
                    colorOnly[i] = new LightmapData
                    {
                        lightmapColor = directionalMaps[i].lightmapColor,
                        shadowMask = directionalMaps[i].shadowMask,
                    };
                }
                LightmapSettings.lightmapsMode = LightmapsMode.NonDirectional;
                LightmapSettings.lightmaps = colorOnly;
            }
            else if (directionalMaps != null)
            {
                LightmapSettings.lightmapsMode = LightmapsMode.CombinedDirectional;
                LightmapSettings.lightmaps = directionalMaps;
                directionalMaps = null;
            }
            appliedDirectional = on;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // エディターがマテリアルと画像をアセットとして保存したあとに呼びます。保存した物は、このコンポーネントでは消しません。
        public void ReleaseOwnedResources() => owned.Clear();

        Renderer CreateShape(string objectName, PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale,
            Color tint, float smoothness, bool isStatic)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.name = objectName;
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            Material mine = CreateMaterial(objectName, tint, smoothness);
            shapeRenderer.sharedMaterial = mine;
            Material urp = CreateUrpMaterial(objectName, tint, smoothness);
            if (isStatic)
            {
                renderers.Add(shapeRenderer);
                myMaterials.Add(mine);
                urpMaterials.Add(urp);
            }
            else
            {
                // 動く物の組は、いつもリストの最後に置きます。
                myMaterials.Add(mine);
                urpMaterials.Add(urp);
            }
            return shapeRenderer;
        }

        void SetEmission(Renderer target, Color emission)
        {
            int index = renderers.IndexOf(target);
            Material mine = myMaterials[index];
            mine.SetColor(EmissionColorId, emission);
            // 自分で光る色を、焼いた光に入れます。
            StaticLightingKeywords.SetEmissionGI(mine, MaterialGlobalIlluminationFlags.BakedEmissive);
            Material urp = urpMaterials[index];
            urp.SetColor(EmissionColorId, emission);
            urp.EnableKeyword("_EMISSION");
            urp.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
        }

        void SetNormalMap(Renderer target, Texture2D normals)
        {
            int index = renderers.IndexOf(target);
            Material mine = myMaterials[index];
            StaticLightingKeywords.SetTexture(mine, "_NormalMap", normals);
            mine.SetFloat(BumpScaleId, 1f);
            Material urp = urpMaterials[index];
            urp.SetTexture(BumpMapId, normals);
            urp.SetFloat(BumpScaleId, 1f);
            urp.EnableKeyword("_NORMALMAP");
        }

        // 色となめらかさだけを決めた、不透明のマテリアルを作ります（金属度は 0）。
        public Material CreateMaterial(string objectName, Color tint, float smoothnessValue)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = objectName });
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in StaticLightingKeywords.TextureKeywords) created.SetTexture(property, null);
            StaticLightingKeywords.SyncTextureKeywords(created);
            StaticLightingKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            StaticLightingKeywords.SetEmissionGI(created, MaterialGlobalIlluminationFlags.None);
            created.EnableKeyword("_REFLECTIONS_URP");
            return created;
        }

        Material CreateUrpMaterial(string objectName, Color tint, float smoothnessValue)
        {
            Shader lit = Shader.Find(UrpLitShaderName);
            if (lit == null) throw new InvalidOperationException($"シェーダー {UrpLitShaderName} が見つかりません。");
            var created = Register(new Material(lit) { name = objectName + " (URP Lit)" });
            created.SetColor(BaseColorId, tint);
            created.SetTexture(BaseMapId, Texture2D.whiteTexture);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, smoothnessValue);
            created.SetColor(EmissionColorId, Color.black);
            return created;
        }

        // 横向きの波のでこぼこです。方向つきのライトマップなら、波の片側が明るく、反対側が暗くなります。
        public static Texture2D CreateBumpNormals(int size)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true)
            {
                name = "Rendering 16 Bumps",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    // 高さ h = sin(4 × 2π × v) の傾きから法線を作ります。V の向き（タイルの奥行き）にだけ傾きます。
                    float v = (y + 0.5f) / size;
                    float slope = Mathf.Cos(v * Mathf.PI * 8f) * 0.9f;
                    var normal = new Vector3(0f, -slope, 1f).normalized;
                    pixels[y * size + x] = new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f);
                }
            }
            texture.SetPixels(pixels);
            texture.Apply(true);
            return texture;
        }

        static void DestroyResource(Object target)
        {
            if (target == null) return;
            if (Application.isPlaying) Destroy(target);
            else DestroyImmediate(target);
        }

        void OnDestroy()
        {
            if (!appliedDirectional) SetDirectional(true);
            if (swappedMaps.Count > 0)
            {
                var kept = new List<LightmapData>();
                foreach (LightmapData data in LightmapSettings.lightmaps)
                {
                    if (!swappedMaps.Contains(data.lightmapColor)) kept.Add(data);
                }
                LightmapSettings.lightmaps = kept.ToArray();
                swappedMaps.Clear();
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
