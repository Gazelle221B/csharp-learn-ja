// Adapted from Jasper Flick, Catlike Coding Rendering 19. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;
using Random = UnityEngine.Random;

namespace CSharpLearn.Rendering.GPUInstancing
{
    // 球をどう描くかです。GameObjects は球ごとのゲームオブジェクト、RenderMeshInstanced はゲームオブジェクトなしで行列の配列から描きます。
    public enum DrawMode
    {
        GameObjects = 0,
        RenderMeshInstanced = 1,
    }

    // 同じ形（球）・同じマテリアルの物をたくさん並べる場面です。
    // 1つずつ描く、SRP Batcher、GPU インスタンシング、Graphics.RenderMeshInstanced を Play 中に切り替えて、見た目と描く回数を比べます。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・床・球を作ります。
    public sealed class Rendering19Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/19 GPU Instancing";
        public const string UrpLitShaderName = "Universal Render Pipeline/Lit";
        // RenderMeshInstanced の1回の呼び出しに渡す数の上限です（Graphics.RenderMeshInstanced のマニュアルの上限と同じ値）。
        // 物ごとに位置の行列と、法線のための逆向きの行列の2つを送るので、1回に渡せるのは 511 個までです。
        // （シェーダーに assumeuniformscaling を書くと逆向きの行列を省けて、1023 個まで渡せます。）
        public const int MaxInstancesPerCall = 511;

        // 物の置き場所です。テストと撮影も同じ値を使います。
        public static readonly Vector3 CameraPosition = new Vector3(0f, 3f, -26f);
        public static readonly Vector3 LightEuler = new Vector3(50f, -30f, 0f);
        public const float FloorHeight = -9.5f;
        public const float SphereSize = 1f;
        // LOD グループを使うときの値です（原文と同じ）。画面の高さの 3% より小さく見えると消え、その前の 0.25 の幅で混ぜます。
        public const float LodCullHeight = 0.03f;
        public const float LodFadeWidth = 0.25f;

        public static readonly int TintId = Shader.PropertyToID("_Tint");
        public static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");

        [Header("Spheres")]
        // 球の数と、球を並べる大きな球の半径です。変えると球を作り直します。
        [Range(1, 5000)] public int instances = 1000;
        [Min(0.5f)] public float radius = 8f;
        public int seed = 19;
        // オンなら、球を1つずつ LOD グループに入れ、遠い球ほど点を間引いて消します（作り直します）。
        public bool lodGroups;

        [Header("Batching")]
        // マテリアルの Enable GPU Instancing です。
        public bool gpuInstancing = true;
        // SRP Batcher を使うかどうかです（GraphicsSettings.useScriptableRenderPipelineBatching）。
        // このコンポーネントを止めたり消したりすると、元の値に戻します。
        public bool srpBatcher = true;
        // オンなら、MaterialPropertyBlock で球ごとに色を入れます。
        public bool randomColors = true;
        public DrawMode drawMode = DrawMode.GameObjects;
        public bool castShadows = true;
        // URP の Lit に差し替えて、自分のシェーダーと比べます。
        public bool useUrpLit;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        readonly List<Renderer> sphereRenderers = new List<Renderer>();
        readonly List<LODGroup> lodGroupList = new List<LODGroup>();
        Matrix4x4[] matrices = Array.Empty<Matrix4x4>();
        Vector4[] colors = Array.Empty<Vector4>();
        Transform sphereRoot;
        Mesh sphereMesh;
        Material myMaterial;
        Material urpMaterial;
        Material floorMaterial;
        MaterialPropertyBlock block;
        MaterialPropertyBlock instancedBlock;
        Camera viewCamera;
        Light mainLight;
        Renderer floorRenderer;

        // 作り直しと、色の入れ直しがいるかどうかを見分けるための、前に使った値です。
        int builtInstances = -1;
        float builtRadius = -1f;
        int builtSeed;
        bool builtLodGroups;
        int appliedColorsKey = -1;
        // SRP Batcher の元の値です。変えたときだけ覚えておき、OnDisable で戻します。
        bool? savedSrpBatcher;

        public Camera ViewCamera => viewCamera;
        public Light MainLight => mainLight;
        public Renderer FloorRenderer => floorRenderer;
        public Mesh SphereMesh => sphereMesh;
        public Material MyMaterial => myMaterial;
        public Material UrpMaterial => urpMaterial;
        public Material CurrentMaterial => useUrpLit ? urpMaterial : myMaterial;
        public IReadOnlyList<Renderer> SphereRenderers => sphereRenderers;
        public IReadOnlyList<LODGroup> LodGroups => lodGroupList;
        public IReadOnlyList<Matrix4x4> Matrices => matrices;
        public IReadOnlyList<Vector4> Colors => colors;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            ApplySettings();
            if (drawMode == DrawMode.RenderMeshInstanced) DrawInstanced();
        }

        void OnDisable()
        {
            // 変えた SRP Batcher の設定を元に戻します。もう一度有効にしたときは、ApplySettings がまた変えます。
            if (savedSrpBatcher.HasValue) GraphicsSettings.useScriptableRenderPipelineBatching = savedSrpBatcher.Value;
            savedSrpBatcher = null;
        }

        public static Rendering19Scene Create(int instances = 1000)
        {
            var root = new GameObject("Rendering 19");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering19Scene>();
            scene.instances = instances;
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
            cameraObject.transform.localPosition = CameraPosition;
            cameraObject.transform.LookAt(transform.position);
            viewCamera = cameraObject.GetComponent<Camera>();
            viewCamera.fieldOfView = 60f;
            viewCamera.farClipPlane = 80f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            myMaterial = CreateMaterial("Sphere", Color.white);
            urpMaterial = CreateUrpMaterial("Sphere (URP Lit)", Color.white);
            floorMaterial = CreateMaterial("Floor", new Color(0.55f, 0.57f, 0.6f));

            GameObject floor = GameObject.CreatePrimitive(PrimitiveType.Quad);
            floor.name = "Floor";
            floor.transform.SetParent(transform, false);
            floor.transform.localPosition = new Vector3(0f, FloorHeight, 0f);
            floor.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            floor.transform.localScale = new Vector3(40f, 40f, 1f);
            DestroyResource(floor.GetComponent<Collider>());
            floorRenderer = floor.GetComponent<Renderer>();
            floorRenderer.sharedMaterial = floorMaterial;

            // Unity の球のメッシュを借ります（Unity の持ち物なので、消しません）。
            GameObject template = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            sphereMesh = template.GetComponent<MeshFilter>().sharedMesh;
            DestroyResource(template);

            block = new MaterialPropertyBlock();
            instancedBlock = new MaterialPropertyBlock();
            BuildSpheres();
            ApplySettings();
        }

        // 球を、半径 radius の大きな球の中にばらばらに並べます。同じ seed なら、毎回同じ並びと色です。
        void BuildSpheres()
        {
            if (sphereRoot != null) DestroyResource(sphereRoot.gameObject);
            sphereRenderers.Clear();
            lodGroupList.Clear();
            sphereRoot = new GameObject("Spheres").transform;
            sphereRoot.SetParent(transform, false);

            int count = Mathf.Max(1, instances);
            matrices = new Matrix4x4[count];
            colors = new Vector4[count];
            Random.State previous = Random.state;
            try
            {
                Random.InitState(seed);
                for (int i = 0; i < count; i++)
                {
                    Vector3 position = Random.insideUnitSphere * radius;
                    matrices[i] = transform.localToWorldMatrix * Matrix4x4.TRS(position, Quaternion.identity, Vector3.one * SphereSize);
                    colors[i] = new Color(Random.value, Random.value, Random.value, 1f);
                }
            }
            finally
            {
                Random.state = previous;
            }

            for (int i = 0; i < count; i++)
            {
                var sphere = new GameObject("Sphere " + i, typeof(MeshFilter), typeof(MeshRenderer));
                sphere.GetComponent<MeshFilter>().sharedMesh = sphereMesh;
                var sphereRenderer = sphere.GetComponent<MeshRenderer>();
                sphereRenderer.sharedMaterial = CurrentMaterial;
                Transform placed = sphere.transform;
                if (lodGroups)
                {
                    // 原文の LOD の球と同じく、1段だけの LOD グループに入れます。小さく見えると消え、その前に点を間引いて混ぜます。
                    var holder = new GameObject("LOD Sphere " + i);
                    sphere.transform.SetParent(holder.transform, false);
                    var group = holder.AddComponent<LODGroup>();
                    group.fadeMode = LODFadeMode.CrossFade;
                    group.SetLODs(new[] { new LOD(LodCullHeight, new Renderer[] { sphereRenderer }) { fadeTransitionWidth = LodFadeWidth } });
                    group.RecalculateBounds();
                    lodGroupList.Add(group);
                    placed = holder.transform;
                }
                placed.SetParent(sphereRoot, false);
                placed.SetPositionAndRotation(matrices[i].GetPosition(), Quaternion.identity);
                placed.localScale = Vector3.one * SphereSize;
                sphereRenderers.Add(sphereRenderer);
            }

            builtInstances = instances;
            builtRadius = radius;
            builtSeed = seed;
            builtLodGroups = lodGroups;
            appliedColorsKey = -1;
        }

        // 今の設定を、マテリアル・球・SRP Batcher へ書き込みます。
        public void ApplySettings()
        {
            if (myMaterial == null) return;
            if (instances != builtInstances || !Mathf.Approximately(radius, builtRadius) || seed != builtSeed || lodGroups != builtLodGroups)
            {
                BuildSpheres();
            }

            // RenderMeshInstanced は、インスタンシングをオンにしたマテリアルでしか描けないので、そのときはオンにします。
            bool instancing = gpuInstancing || drawMode == DrawMode.RenderMeshInstanced;
            myMaterial.enableInstancing = instancing;
            urpMaterial.enableInstancing = instancing;

            if (GraphicsSettings.useScriptableRenderPipelineBatching != srpBatcher)
            {
                if (!savedSrpBatcher.HasValue) savedSrpBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
                GraphicsSettings.useScriptableRenderPipelineBatching = srpBatcher;
            }

            Material current = CurrentMaterial;
            bool visible = drawMode == DrawMode.GameObjects;
            ShadowCastingMode shadows = castShadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            foreach (Renderer sphereRenderer in sphereRenderers)
            {
                if (sphereRenderer.sharedMaterial != current) sphereRenderer.sharedMaterial = current;
                sphereRenderer.enabled = visible;
                sphereRenderer.shadowCastingMode = shadows;
            }

            int colorsKey = randomColors ? 1 : 0;
            if (colorsKey != appliedColorsKey)
            {
                for (int i = 0; i < sphereRenderers.Count; i++)
                {
                    if (randomColors)
                    {
                        // SetPropertyBlock は中身を写し取るので、同じ入れ物を使い回せます（原文と同じ）。
                        // 自分のシェーダーは _Tint、URP の Lit は _BaseColor を読みます。両方に入れておきます。
                        block.SetColor(TintId, colors[i]);
                        block.SetColor(BaseColorId, colors[i]);
                        sphereRenderers[i].SetPropertyBlock(block);
                    }
                    else
                    {
                        // null を渡すと、物ごとの値を外します。マテリアルの色（白）に戻ります。
                        sphereRenderers[i].SetPropertyBlock(null);
                    }
                }
                instancedBlock.Clear();
                if (randomColors)
                {
                    // SetColor は、Linear のときに色をシェーダーが計算に使う値へ直してから渡します。
                    // SetVectorArray は数をそのまま渡すので、ゲームオブジェクトの球と同じ色にするには、Linear では自分で直します。
                    Vector4[] values = colors;
                    if (QualitySettings.activeColorSpace == ColorSpace.Linear)
                    {
                        values = new Vector4[colors.Length];
                        for (int i = 0; i < colors.Length; i++) values[i] = ((Color)colors[i]).linear;
                    }
                    instancedBlock.SetVectorArray(TintId, values);
                    instancedBlock.SetVectorArray(BaseColorId, values);
                }
                appliedColorsKey = colorsKey;
            }
        }

        // ゲームオブジェクトを使わずに、行列の配列から球を描きます。毎フレーム呼びます（呼んだフレームだけ描かれます）。
        public void DrawInstanced()
        {
            var parameters = new RenderParams(CurrentMaterial)
            {
                // 色の配列（_Tint）は、配列の i 番目が i 番目の球の色になります。
                matProps = randomColors ? instancedBlock : null,
                layer = gameObject.layer,
                shadowCastingMode = castShadows ? ShadowCastingMode.On : ShadowCastingMode.Off,
                receiveShadows = true,
                // 全部の球を囲む箱です。カメラに映るかどうかを、この箱で決めます。
                worldBounds = new Bounds(transform.position, Vector3.one * (radius + SphereSize) * 2f),
            };
            for (int start = 0; start < matrices.Length; start += MaxInstancesPerCall)
            {
                int count = Mathf.Min(MaxInstancesPerCall, matrices.Length - start);
                Graphics.RenderMeshInstanced(parameters, sphereMesh, 0, matrices, count, start);
            }
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        public Material CreateMaterial(string objectName, Color tint) =>
            Register(NewMaterial(shader != null ? shader : Shader.Find(ShaderName), objectName, tint));

        // 自分のシェーダーの不透明なマテリアルを作ります。テストもこの関数で作ります（消すのは呼んだ側です）。
        public static Material NewMaterial(Shader found, string objectName, Color tint)
        {
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = objectName };
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            foreach (var (property, _) in GPUInstancingKeywords.TextureKeywords) created.SetTexture(property, null);
            GPUInstancingKeywords.SyncTextureKeywords(created);
            GPUInstancingKeywords.SetRenderingMode(created, RenderingMode.Opaque);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.5f);
            created.EnableKeyword("_REFLECTIONS_URP");
            return created;
        }

        Material CreateUrpMaterial(string objectName, Color tint)
        {
            Shader lit = Shader.Find(UrpLitShaderName);
            if (lit == null) throw new InvalidOperationException($"シェーダー {UrpLitShaderName} が見つかりません。");
            var created = Register(new Material(lit) { name = objectName });
            created.SetColor(BaseColorId, tint);
            created.SetTexture(BaseMapId, Texture2D.whiteTexture);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.5f);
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
