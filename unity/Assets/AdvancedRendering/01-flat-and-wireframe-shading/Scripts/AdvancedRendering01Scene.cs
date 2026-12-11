// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 1 (Flat and Wireframe Shading). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.AdvancedRendering.FlatWireframe
{
    // なめらかな陰影・平らな陰影（ddx・ddy）・平らな陰影とワイヤーフレーム（geometry）の3つの球を並べる場面です。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・床・3つの球を作ります。
    // Play 中にインスペクターで、線の色・太さ・なめらかさを変えて見比べます。
    public sealed class AdvancedRendering01Scene : MonoBehaviour
    {
        public const string FlatShadingShaderName = "Custom/AdvancedRendering/01 Flat Shading";
        public const string WireframeShaderName = "Custom/AdvancedRendering/01 Flat Wireframe";
        public const string FlatShadingKeyword = "_FLAT_SHADING";

        public static readonly int TintId = Shader.PropertyToID("_Tint");
        public static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        public static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        public static readonly int FlatShadingId = Shader.PropertyToID("_FlatShading");
        public static readonly int WireframeColorId = Shader.PropertyToID("_WireframeColor");
        public static readonly int WireframeSmoothingId = Shader.PropertyToID("_WireframeSmoothing");
        public static readonly int WireframeThicknessId = Shader.PropertyToID("_WireframeThickness");

        public static readonly Vector3 LightEuler = new Vector3(40f, -35f, 0f);
        // 3つの球の間の距離です。テストと撮影も同じ値を使います。
        public const float Spacing = 1.7f;

        [Header("Wireframe")]
        public Color wireframeColor = new Color(0.08f, 0.1f, 0.16f);
        // 線の太さとなめらかさです。どちらも画面の画素いくつ分かで数えます（原文の範囲 0〜10）。
        [Range(0f, 10f)] public float wireframeThickness = 1f;
        [Range(0f, 10f)] public float wireframeSmoothing = 1f;

        [Header("Motion")]
        // 球が縦の軸のまわりを回る速さ（1秒に何度か）です。0 なら止まります。
        public float spinSpeed = 15f;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader flatShadingShader;
        public Shader wireframeShader;

        readonly List<Object> owned = new List<Object>();
        Camera viewCamera;
        Light mainLight;
        Material smoothMaterial;
        Material flatMaterial;
        Material wireframeMaterial;
        readonly Transform[] spheres = new Transform[3];

        public Camera ViewCamera => viewCamera;
        public Light MainLight => mainLight;
        public Material SmoothMaterial => smoothMaterial;
        public Material FlatMaterial => flatMaterial;
        public Material WireframeMaterial => wireframeMaterial;
        public IReadOnlyList<Transform> Spheres => spheres;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            if (spinSpeed != 0f)
            {
                foreach (Transform sphere in spheres) sphere.Rotate(0f, spinSpeed * Time.deltaTime, 0f, Space.World);
            }
            ApplySettings();
        }

        public void Build()
        {
            if (wireframeMaterial != null) return;
            if (!SystemInfo.supportsGeometryShaders)
            {
                Debug.LogWarning("この環境は geometry shader に対応していません。右の球は ddx・ddy の平らな陰影で描かれ、線は出ません。");
            }

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.9f, -4.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(16f, 0f, 0f);
            viewCamera = cameraObject.GetComponent<Camera>();
            viewCamera.fieldOfView = 50f;
            viewCamera.nearClipPlane = 0.1f;
            viewCamera.farClipPlane = 30f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            Shader flatShader = flatShadingShader != null ? flatShadingShader : Shader.Find(FlatShadingShaderName);
            Shader wireShader = wireframeShader != null ? wireframeShader : Shader.Find(WireframeShaderName);
            var sphereColor = new Color(0.95f, 0.62f, 0.32f);
            smoothMaterial = Register(NewMaterial(flatShader, "Smooth", sphereColor));
            SetFlatShading(smoothMaterial, false);
            flatMaterial = Register(NewMaterial(flatShader, "Flat (ddx, ddy)", sphereColor));
            SetFlatShading(flatMaterial, true);
            wireframeMaterial = Register(NewMaterial(wireShader, "Flat Wireframe", new Color(0.93f, 0.9f, 0.82f)));
            Material floorMaterial = Register(NewMaterial(flatShader, "Floor", new Color(0.55f, 0.6f, 0.68f)));
            SetFlatShading(floorMaterial, false);

            GameObject floor = GameObject.CreatePrimitive(PrimitiveType.Plane);
            floor.name = "Floor";
            floor.transform.SetParent(transform, false);
            floor.transform.localScale = new Vector3(1.2f, 1f, 0.8f);
            DestroyResource(floor.GetComponent<Collider>());
            floor.GetComponent<Renderer>().sharedMaterial = floorMaterial;

            Material[] materials = { smoothMaterial, flatMaterial, wireframeMaterial };
            string[] names = { "Smooth Sphere", "Flat Sphere (ddx, ddy)", "Flat Wireframe Sphere (geometry)" };
            for (int i = 0; i < 3; i++)
            {
                GameObject sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                sphere.name = names[i];
                sphere.transform.SetParent(transform, false);
                sphere.transform.localPosition = new Vector3((i - 1) * Spacing, 0.7f, 0f);
                sphere.transform.localScale = Vector3.one * 1.3f;
                DestroyResource(sphere.GetComponent<Collider>());
                sphere.GetComponent<Renderer>().sharedMaterial = materials[i];
                spheres[i] = sphere.transform;
            }

            ApplySettings();
        }

        // インスペクターの値を、ワイヤーフレームのマテリアルに入れます。Play 中は毎フレーム呼びます。
        public void ApplySettings()
        {
            if (wireframeMaterial == null) return;
            SetWireframe(wireframeMaterial, wireframeColor, wireframeThickness, wireframeSmoothing);
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 画像のない、色だけのマテリアルを作ります。テストと撮影もこの関数で作ります（消すのは呼んだ側です）。
        public static Material NewMaterial(Shader found, string objectName, Color tint)
        {
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {FlatShadingShaderName} か {WireframeShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = objectName };
            created.SetTexture(MainTexId, Texture2D.whiteTexture);
            created.SetColor(TintId, tint);
            created.SetFloat(MetallicId, 0f);
            created.SetFloat(SmoothnessId, 0.3f);
            return created;
        }

        // 平らな陰影（ddx・ddy）のオンとオフです。欄の値（_FlatShading）とキーワードを一緒に変えます
        // （[Toggle] の欄は、インスペクターで変えたときにだけ、Unity がキーワードを合わせてくれます）。
        public static void SetFlatShading(Material material, bool flat)
        {
            material.SetFloat(FlatShadingId, flat ? 1f : 0f);
            if (flat) material.EnableKeyword(FlatShadingKeyword);
            else material.DisableKeyword(FlatShadingKeyword);
        }

        public static void SetWireframe(Material material, Color color, float thickness, float smoothing)
        {
            material.SetColor(WireframeColorId, color);
            material.SetFloat(WireframeThicknessId, thickness);
            material.SetFloat(WireframeSmoothingId, smoothing);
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
