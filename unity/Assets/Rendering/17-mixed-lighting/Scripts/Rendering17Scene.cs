// Adapted from Jasper Flick, Catlike Coding Rendering 17. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.MixedLighting
{
    // 焼いた光と実行中の光を混ぜる（Mixed）光源の場面です。長い床の手前と奥に柱を1本ずつ立て、手前に動く球を置きます。
    // 奥の柱は、影の距離（Shadow Distance）より遠くにあります。実行中の影は、そこでは描かれません。
    // メニューの「Rendering > 17 Mixed Lighting > Build and Bake Scenes」で、混ぜ方の違う3つのシーンを作って焼きます。
    // Play 中は、影の距離を短くし、Distance Shadowmask の切り替えを Quality の設定に書き込みます。破棄すると元に戻します。
    public sealed class Rendering17Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/17 Mixed Lighting";
        public const string UrpLitShaderName = "Universal Render Pipeline/Lit";

        // 物の置き場所です。テストと撮影も同じ値を使います。
        public static readonly Vector3 FloorCenter = new Vector3(0f, 0f, 10f);
        public static readonly Vector2 FloorSize = new Vector2(8f, 30f);
        public static readonly Vector3 NearPillarPosition = new Vector3(-1.5f, 1f, 0f);
        public static readonly Vector3 FarPillarPosition = new Vector3(-1.5f, 1f, 16f);
        public static readonly Vector3 PillarSize = new Vector3(0.5f, 2f, 3f);
        public static readonly Vector3 SpherePosition = new Vector3(1.5f, 0.5f, 0.5f);
        // 光は上から 50° の角度で、右（+X）へ向かって差します。柱の影は右へ伸びます。
        public static readonly Vector3 LightEuler = new Vector3(50f, 90f, 0f);
        public static readonly Vector3 CameraPosition = new Vector3(0f, 6f, -6f);
        public static readonly Vector3 CameraEuler = new Vector3(28f, 0f, 0f);
        // 手前の柱の影（カメラから約 9 m）は内側、奥の柱の影（約 17 m）は外側になる長さです。
        public const float DefaultShadowDistance = 12f;
        public static readonly Color AmbientColor = new Color(0.15f, 0.15f, 0.17f, 1f);
        public static readonly Color SubtractiveShadowColor = new Color(0.6f, 0.3f, 0.3f, 1f);

        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int OcclusionStrengthId = Shader.PropertyToID("_OcclusionStrength");
        static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
        static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");

        [Header("Try in Play mode")]
        // オンなら Distance Shadowmask、オフなら Shadowmask です（Shadowmask で焼いたシーンだけで違いが出ます）。
        public bool distanceShadowmask;
        // 実行中の影を描く距離です。URP のアセットの Shadow Distance に書き込みます。
        [Range(2f, 40f)] public float shadowDistance = DefaultShadowDistance;
        // URP の Lit に差し替えて、自分のシェーダーと比べます。
        public bool useUrpLit;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        // どの混ぜ方で焼いたかです（ビルダーが書き込みます）。焼き方は Lighting の設定にあり、実行中には変えられません。
        [SerializeField] MixedLightingMode bakedMode = MixedLightingMode.IndirectOnly;
        [SerializeField, HideInInspector] Light mainLight;
        [SerializeField, HideInInspector] Renderer floorRenderer;
        [SerializeField, HideInInspector] Renderer nearPillar;
        [SerializeField, HideInInspector] Renderer farPillar;
        [SerializeField, HideInInspector] Renderer sphereRenderer;
        [SerializeField, HideInInspector] List<Renderer> renderers = new List<Renderer>();
        [SerializeField, HideInInspector] List<Material> myMaterials = new List<Material>();
        [SerializeField, HideInInspector] List<Material> urpMaterials = new List<Material>();

        readonly List<Object> owned = new List<Object>();
        bool savedSettings;
        ShadowmaskMode previousShadowmaskMode;
        float previousShadowDistance;
        // 値を読んだ URP アセットを覚えておき、戻すときも同じアセットへ書きます。
        UniversalRenderPipelineAsset savedPipeline;
        bool appliedUrp;

        public MixedLightingMode BakedMode { get => bakedMode; set => bakedMode = value; }
        public Light MainLight => mainLight;
        public Renderer FloorRenderer => floorRenderer;
        public Renderer NearPillar => nearPillar;
        public Renderer FarPillar => farPillar;
        public Renderer SphereRenderer => sphereRenderer;
        // 焼いた光を受け取る（Static にする）物です。動く球は入りません。
        public IReadOnlyList<Renderer> StaticRenderers => renderers;
        public IReadOnlyList<Object> OwnedResources => owned;

        static UniversalRenderPipelineAsset Pipeline => GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            ApplySettings();
        }

        public static Rendering17Scene Create()
        {
            var root = new GameObject("Rendering 17");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering17Scene>();
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (floorRenderer != null) return;

            var lightObject = new GameObject("Mixed Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.color = Color.white;
            mainLight.intensity = 1f;
            mainLight.shadows = LightShadows.Soft;
            // Mixed は「間接光は焼き、直接の光は実行中に計算する」光です。影をどう混ぜるかは Lighting の設定で決めます。
#if UNITY_EDITOR
            mainLight.lightmapBakeType = LightmapBakeType.Mixed;
#endif

            floorRenderer = CreateShape("Floor", PrimitiveType.Quad, FloorCenter, new Vector3(90f, 0f, 0f),
                new Vector3(FloorSize.x, FloorSize.y, 1f), new Color(0.75f, 0.75f, 0.75f), true);
            nearPillar = CreateShape("Near Pillar", PrimitiveType.Cube, NearPillarPosition, Vector3.zero, PillarSize,
                new Color(0.8f, 0.78f, 0.7f), true);
            farPillar = CreateShape("Far Pillar", PrimitiveType.Cube, FarPillarPosition, Vector3.zero, PillarSize,
                new Color(0.8f, 0.78f, 0.7f), true);
            sphereRenderer = CreateShape("Dynamic Sphere", PrimitiveType.Sphere, SpherePosition, Vector3.zero, Vector3.one,
                new Color(0.4f, 0.6f, 0.9f), false);
            sphereRenderer.lightProbeUsage = LightProbeUsage.BlendProbes;

            var probeObject = new GameObject("Light Probe Group", typeof(LightProbeGroup));
            probeObject.transform.SetParent(transform, false);
#if UNITY_EDITOR
            probeObject.GetComponent<LightProbeGroup>().probePositions = ProbePositions().ToArray();
#endif
        }

        // 床の上に、2段の格子で並べます。柱の中に入る点は外します。
        public static List<Vector3> ProbePositions()
        {
            var positions = new List<Vector3>();
            var near = new Bounds(NearPillarPosition, PillarSize + Vector3.one * 0.2f);
            var far = new Bounds(FarPillarPosition, PillarSize + Vector3.one * 0.2f);
            foreach (float y in new[] { 0.5f, 2.5f })
            {
                for (float z = -4f; z <= 24f; z += 4f)
                {
                    foreach (float x in new[] { -3f, 0f, 3f })
                    {
                        var position = new Vector3(x, y, z);
                        if (!near.Contains(position) && !far.Contains(position)) positions.Add(position);
                    }
                }
            }
            return positions;
        }

        // 今の切り替えを、Quality と URP の設定、マテリアルへ書き込みます。最初に呼んだときに元の値を覚えます。
        public void ApplySettings()
        {
            if (floorRenderer == null) return;
            if (!savedSettings)
            {
                previousShadowmaskMode = QualitySettings.shadowmaskMode;
                savedPipeline = Pipeline;
                if (savedPipeline != null) previousShadowDistance = savedPipeline.shadowDistance;
                savedSettings = true;
            }
            QualitySettings.shadowmaskMode = distanceShadowmask ? ShadowmaskMode.DistanceShadowmask : ShadowmaskMode.Shadowmask;
            if (Pipeline != null) Pipeline.shadowDistance = shadowDistance;
            if (appliedUrp != useUrpLit)
            {
                List<Material> source = useUrpLit ? urpMaterials : myMaterials;
                for (int i = 0; i < renderers.Count; i++) renderers[i].sharedMaterial = source[i];
                sphereRenderer.sharedMaterial = source[renderers.Count];
                appliedUrp = useUrpLit;
            }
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
            // 動く物の組は、いつもリストの最後に置きます（動く物は最後に作ります）。
            if (isStatic) renderers.Add(shapeRenderer);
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
            foreach (var (property, _) in MixedLightingKeywords.TextureKeywords) created.SetTexture(property, null);
            MixedLightingKeywords.SyncTextureKeywords(created);
            MixedLightingKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.2f);
            created.SetFloat(OcclusionStrengthId, 1f);
            created.SetColor(EmissionColorId, Color.black);
            MixedLightingKeywords.SetEmissionGI(created, MaterialGlobalIlluminationFlags.None);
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
            if (savedSettings)
            {
                QualitySettings.shadowmaskMode = previousShadowmaskMode;
                if (savedPipeline != null) savedPipeline.shadowDistance = previousShadowDistance;
                savedPipeline = null;
                savedSettings = false;
            }
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
