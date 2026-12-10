// Adapted from Jasper Flick, Catlike Coding Rendering 18. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.RealtimeGI
{
    // 実行中に間接光を計算し直す（リアルタイム GI）場面です。光の強さや色、発光の色を Play 中に変えると、跳ね返った光もついてきます。
    // 長い棒は動く物なので、ライトプローブの光を受けます。棒の全体が同じ1か所の光を受けることも、ここで確かめます。
    // 右手前には LOD Group を置きます。カメラから遠ざかると球（LOD 0）が箱（LOD 1）に替わり、切り替えの間は点を間引いて混ぜます。
    // メニューの「Rendering > 18 Realtime GI and LOD > Build and Precompute Scene」でシーンを作り、リアルタイム GI の下準備をします。
    public sealed class Rendering18Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/18 Realtime GI and LOD";
        public const string UrpLitShaderName = "Universal Render Pipeline/Lit";

        // 物の置き場所です。テストと撮影も同じ値を使います。
        public static readonly Vector3 LightEuler = new Vector3(50f, 0f, 0f);
        public static readonly Vector3 BoxPosition = new Vector3(-2f, 1f, 1.5f);
        public static readonly Vector3 BoxSize = new Vector3(1.6f, 2f, 1f);
        public static readonly Vector3 WallPosition = new Vector3(0f, 1.5f, 3.6f);
        public static readonly Vector3 WallSize = new Vector3(8f, 3f, 0.3f);
        public static readonly Vector3 EmitterPosition = new Vector3(3f, 0.25f, -2.5f);
        public static readonly Vector3 EmitterSize = new Vector3(1f, 0.5f, 1f);
        public static readonly Vector3 BarPosition = new Vector3(-0.65f, 0.15f, -2.5f);
        public static readonly Vector3 BarSize = new Vector3(5.7f, 0.3f, 0.3f);
        public static readonly Vector3 LodPosition = new Vector3(3.2f, 0.6f, 1.2f);
        public const float LodSphereSize = 1f;
        public const float LodCubeSize = 0.7f;
        // LOD 0 は画面の高さの 50% より大きく見える間、LOD 1 は 15% までです。その下では描きません。
        public const float Lod0Height = 0.5f;
        public const float Lod1Height = 0.15f;
        // LOD 0 の範囲（50%〜100%）の、下から 40% を切り替えの幅にします。
        public const float Lod0FadeWidth = 0.4f;
        public static readonly Color AmbientColor = new Color(0.1f, 0.1f, 0.12f, 1f);
        public static readonly Color DefaultEmission = new Color(0f, 3f, 0f, 1f);
        public static readonly Color Lod0Color = new Color(0.9f, 0.25f, 0.2f, 1f);
        public static readonly Color Lod1Color = new Color(0.2f, 0.35f, 0.9f, 1f);

        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");

        [Header("Realtime GI")]
        [Range(0f, 2f)] public float lightIntensity = 1f;
        public Color lightColor = Color.white;
        // 発光する箱の色です。変えると DynamicGI.SetEmissive で、リアルタイム GI にも知らせます。
        [ColorUsage(false, true)] public Color emission = DefaultEmission;
        // URP の Lit に差し替えて、自分のシェーダーと比べます。
        public bool useUrpLit;

        [Header("LOD Group")]
        // オンなら、2つの LOD を点の間引きで混ぜて切り替えます（Fade Mode の Cross Fade）。
        public bool crossFade = true;
        // オンなら、切り替えの幅ではなく、時間（約 0.5 秒）をかけて混ぜます。
        public bool animateCrossFading;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        [SerializeField, HideInInspector] Light mainLight;
        [SerializeField, HideInInspector] Renderer floorRenderer;
        [SerializeField, HideInInspector] Renderer boxRenderer;
        [SerializeField, HideInInspector] Renderer wallRenderer;
        [SerializeField, HideInInspector] Renderer emitterRenderer;
        [SerializeField, HideInInspector] Renderer barRenderer;
        [SerializeField, HideInInspector] Renderer lod0Renderer;
        [SerializeField, HideInInspector] Renderer lod1Renderer;
        [SerializeField, HideInInspector] LODGroup lodGroup;
        [SerializeField, HideInInspector] List<Renderer> staticRenderers = new List<Renderer>();
        [SerializeField, HideInInspector] List<Renderer> allRenderers = new List<Renderer>();
        [SerializeField, HideInInspector] List<Material> myMaterials = new List<Material>();
        [SerializeField, HideInInspector] List<Material> urpMaterials = new List<Material>();

        readonly List<Object> owned = new List<Object>();
        bool appliedUrp;
        Color appliedEmission = new Color(-1f, -1f, -1f, -1f);

        public Light MainLight => mainLight;
        public Renderer FloorRenderer => floorRenderer;
        public Renderer EmitterRenderer => emitterRenderer;
        public Renderer BarRenderer => barRenderer;
        public Renderer Lod0Renderer => lod0Renderer;
        public Renderer Lod1Renderer => lod1Renderer;
        public LODGroup LodGroup => lodGroup;
        // リアルタイム GI に加わる（Static にする）物です。棒と LOD の形は動く物として扱います。
        public IReadOnlyList<Renderer> StaticRenderers => staticRenderers;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            ApplySettings();
        }

        public static Rendering18Scene Create()
        {
            var root = new GameObject("Rendering 18");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering18Scene>();
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (floorRenderer != null) return;

            var lightObject = new GameObject("Realtime Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;
            // Realtime の光です。リアルタイム GI は、この光の跳ね返りを実行中に計算し直します。
#if UNITY_EDITOR
            mainLight.lightmapBakeType = LightmapBakeType.Realtime;
#endif

            floorRenderer = CreateShape("Floor", PrimitiveType.Quad, Vector3.zero, new Vector3(90f, 0f, 0f),
                new Vector3(10f, 10f, 1f), new Color(0.75f, 0.75f, 0.75f), true);
            boxRenderer = CreateShape("Box", PrimitiveType.Cube, BoxPosition, Vector3.zero, BoxSize,
                new Color(0.8f, 0.78f, 0.7f), true);
            wallRenderer = CreateShape("White Wall", PrimitiveType.Cube, WallPosition, Vector3.zero, WallSize,
                new Color(0.9f, 0.9f, 0.9f), true);
            emitterRenderer = CreateShape("Green Emitter", PrimitiveType.Cube, EmitterPosition, Vector3.zero, EmitterSize,
                new Color(0.1f, 0.3f, 0.1f), true);
            int emitterIndex = allRenderers.IndexOf(emitterRenderer);
            // 発光をリアルタイム GI に入れる印です。焼いた光（Baked）ではなく、実行中に変えられる方（Realtime）を選びます。
            RealtimeGIKeywords.SetEmissionGI(myMaterials[emitterIndex], MaterialGlobalIlluminationFlags.RealtimeEmissive);
            urpMaterials[emitterIndex].EnableKeyword("_EMISSION");
            urpMaterials[emitterIndex].globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive;

            barRenderer = CreateShape("Long Bar", PrimitiveType.Cube, BarPosition, Vector3.zero, BarSize,
                new Color(0.8f, 0.8f, 0.8f), false);
            barRenderer.lightProbeUsage = LightProbeUsage.BlendProbes;

            var lodObject = new GameObject("LOD Group");
            lodObject.transform.SetParent(transform, false);
            lodObject.transform.localPosition = LodPosition;
            lod0Renderer = CreateShape("LOD 0 Sphere", PrimitiveType.Sphere, Vector3.zero, Vector3.zero,
                Vector3.one * LodSphereSize, Lod0Color, false);
            lod0Renderer.transform.SetParent(lodObject.transform, false);
            lod1Renderer = CreateShape("LOD 1 Cube", PrimitiveType.Cube, Vector3.zero, Vector3.zero,
                Vector3.one * LodCubeSize, Lod1Color, false);
            lod1Renderer.transform.SetParent(lodObject.transform, false);
            lodGroup = lodObject.AddComponent<LODGroup>();
            // 2つ目の引数の割合より大きく見える間、その LOD を使います。fadeTransitionWidth は切り替えの幅です。
            lodGroup.SetLODs(new[]
            {
                new LOD(Lod0Height, new[] { lod0Renderer }) { fadeTransitionWidth = Lod0FadeWidth },
                new LOD(Lod1Height, new[] { lod1Renderer }) { fadeTransitionWidth = 0f },
            });
            lodGroup.RecalculateBounds();

            var probeObject = new GameObject("Light Probe Group", typeof(LightProbeGroup));
            probeObject.transform.SetParent(transform, false);
#if UNITY_EDITOR
            probeObject.GetComponent<LightProbeGroup>().probePositions = ProbePositions().ToArray();
#endif
            ApplySettings();
        }

        // 床の上に 2 段の格子で並べ、箱・壁・発光する箱の中に入る点は外します。
        public static List<Vector3> ProbePositions()
        {
            var blocked = new[]
            {
                new Bounds(BoxPosition, BoxSize + Vector3.one * 0.2f),
                new Bounds(WallPosition, WallSize + Vector3.one * 0.2f),
                new Bounds(EmitterPosition, EmitterSize + Vector3.one * 0.2f),
            };
            var positions = new List<Vector3>();
            foreach (float y in new[] { 0.3f, 2.5f })
            {
                foreach (float z in new[] { -4.5f, -3.2f, -1.5f, 1.2f, 3f })
                {
                    foreach (float x in new[] { -4.5f, -3f, -1f, 1f, 2.2f, 4.5f })
                    {
                        var position = new Vector3(x, y, z);
                        bool inside = false;
                        foreach (Bounds bounds in blocked) inside |= bounds.Contains(position);
                        if (!inside) positions.Add(position);
                    }
                }
            }
            return positions;
        }

        // 今の設定を、光、発光、マテリアル、LOD Group へ書き込みます。
        public void ApplySettings()
        {
            if (floorRenderer == null) return;
            mainLight.intensity = lightIntensity;
            mainLight.color = lightColor;
            if (appliedEmission != emission)
            {
                int index = allRenderers.IndexOf(emitterRenderer);
                myMaterials[index].SetColor(EmissionColorId, emission);
                urpMaterials[index].SetColor(EmissionColorId, emission);
                // マテリアルの色を変えるだけでは、リアルタイム GI は気づきません。この関数で知らせます。
                if (Application.isPlaying) DynamicGI.SetEmissive(emitterRenderer, emission);
                appliedEmission = emission;
            }
            if (appliedUrp != useUrpLit)
            {
                List<Material> source = useUrpLit ? urpMaterials : myMaterials;
                for (int i = 0; i < allRenderers.Count; i++) allRenderers[i].sharedMaterial = source[i];
                appliedUrp = useUrpLit;
            }
            lodGroup.fadeMode = crossFade ? LODFadeMode.CrossFade : LODFadeMode.None;
            lodGroup.animateCrossFading = animateCrossFading;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // エディターがマテリアルをアセットとして保存したあとに呼びます。保存した物は、このコンポーネントでは消しません。
        public void ReleaseOwnedResources() => owned.Clear();

        Renderer CreateShape(string objectName, PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale,
            Color tint, bool isStatic)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.name = objectName;
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            Material mine = CreateMaterial(objectName, tint);
            shapeRenderer.sharedMaterial = mine;
            myMaterials.Add(mine);
            urpMaterials.Add(CreateUrpMaterial(objectName, tint));
            allRenderers.Add(shapeRenderer);
            if (isStatic) staticRenderers.Add(shapeRenderer);
            return shapeRenderer;
        }

        public Material CreateMaterial(string objectName, Color tint)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = Register(new Material(found) { name = objectName });
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in RealtimeGIKeywords.TextureKeywords) created.SetTexture(property, null);
            RealtimeGIKeywords.SyncTextureKeywords(created);
            RealtimeGIKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.2f);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            RealtimeGIKeywords.SetEmissionGI(created, MaterialGlobalIlluminationFlags.None);
            created.EnableKeyword("_REFLECTIONS_URP");
            return created;
        }

        Material CreateUrpMaterial(string objectName, Color tint)
        {
            Shader lit = Shader.Find(UrpLitShaderName);
            if (lit == null) throw new InvalidOperationException($"シェーダー {UrpLitShaderName} が見つかりません。");
            var created = Register(new Material(lit) { name = objectName + " (URP Lit)" });
            created.SetColor(BaseColorId, tint);
            created.SetTexture(BaseMapId, Texture2D.whiteTexture);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.2f);
            created.SetColor(EmissionColorId, Color.black);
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
