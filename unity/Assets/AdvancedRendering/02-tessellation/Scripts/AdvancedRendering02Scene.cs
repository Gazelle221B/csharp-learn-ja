// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 2 (Tessellation). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.AdvancedRendering.Tessellation
{
    // 係数の決め方です。数字はシェーダーの _Tessellation の値（KeywordEnum の並び順）と同じです。
    public enum TessellationMode
    {
        // どの辺も同じ係数（Tessellation Uniform）で分けます。
        Uniform = 0,
        // 画面の上での辺の長さから、辺ごとに係数を決めます。
        Edge = 1,
    }

    // 係数の数え方です。数字はシェーダーの _Partitioning の値と同じです。
    public enum Partitioning
    {
        Integer = 0,
        FractionalOdd = 1,
        FractionalEven = 2,
    }

    // テッセレーションを試す場面です。四角形と球を、ワイヤーフレームの線つきで描きます。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・四角形・球を作ります。
    // Play 中にインスペクターで、係数の決め方・係数・辺の長さ・数え方を変えて、線の増え方を見比べます。
    public sealed class AdvancedRendering02Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/AdvancedRendering/02 Tessellation";

        public static readonly int TintId = Shader.PropertyToID("_Tint");
        public static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        public static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        public static readonly int WireframeColorId = Shader.PropertyToID("_WireframeColor");
        public static readonly int WireframeSmoothingId = Shader.PropertyToID("_WireframeSmoothing");
        public static readonly int WireframeThicknessId = Shader.PropertyToID("_WireframeThickness");
        public static readonly int TessellationModeId = Shader.PropertyToID("_Tessellation");
        public static readonly int TessellationUniformId = Shader.PropertyToID("_TessellationUniform");
        public static readonly int TessellationEdgeLengthId = Shader.PropertyToID("_TessellationEdgeLength");
        public static readonly int PartitioningId = Shader.PropertyToID("_Partitioning");

        // KeywordEnum が作るキーワードです（プロパティ名を大文字にして、_ と選択肢の名前を付けた名前）。
        public static readonly string[] ModeKeywords = { "_TESSELLATION_UNIFORM", "_TESSELLATION_EDGE" };
        public static readonly string[] PartitioningKeywords =
            { "_PARTITIONING_INTEGER", "_PARTITIONING_FRACTIONALODD", "_PARTITIONING_FRACTIONALEVEN" };

        public static readonly Vector3 LightEuler = new Vector3(45f, -30f, 0f);

        [Header("Tessellation")]
        // 最初は Edge です。大きな四角形は細かく、小さな三角形の球はほとんど分けずに描きます。
        public TessellationMode mode = TessellationMode.Edge;
        // Uniform のときの係数です（1〜64）。
        [Range(1f, 64f)] public float uniform = 3f;
        // Edge のときの、1本の辺を画面の何画素にしたいかです（5〜100）。
        [Range(5f, 100f)] public float edgeLength = 40f;
        public Partitioning partitioning = Partitioning.FractionalOdd;

        [Header("Camera")]
        // カメラと物の距離です。Edge では、近づくほど細かく分かれます。
        [Range(2f, 20f)] public float cameraDistance = 4.5f;

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        Camera viewCamera;
        Light mainLight;
        Material material;

        public Camera ViewCamera => viewCamera;
        public Light MainLight => mainLight;
        public Material Material => material;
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
            if (!SystemInfo.supportsTessellationShaders || !SystemInfo.supportsGeometryShaders)
            {
                Debug.LogWarning("この環境はテッセレーションか geometry shader に対応していません。このシェーダーは描けません（ピンク色になります）。");
            }

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            viewCamera = cameraObject.GetComponent<Camera>();
            viewCamera.fieldOfView = 45f;
            viewCamera.nearClipPlane = 0.1f;
            viewCamera.farClipPlane = 60f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(LightEuler);
            mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            material = Register(NewMaterial(shader != null ? shader : Shader.Find(ShaderName), "Tessellation",
                new Color(0.93f, 0.9f, 0.82f)));

            // 左に四角形（三角形2つ）、右に球を置きます。
            GameObject quad = GameObject.CreatePrimitive(PrimitiveType.Quad);
            quad.name = "Quad";
            quad.transform.SetParent(transform, false);
            quad.transform.localPosition = new Vector3(-0.85f, 0f, 0f);
            quad.transform.localScale = new Vector3(1.4f, 1.4f, 1f);
            DestroyResource(quad.GetComponent<Collider>());
            quad.GetComponent<Renderer>().sharedMaterial = material;

            GameObject sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            sphere.name = "Sphere";
            sphere.transform.SetParent(transform, false);
            sphere.transform.localPosition = new Vector3(0.9f, 0f, 0f);
            sphere.transform.localScale = Vector3.one * 1.4f;
            DestroyResource(sphere.GetComponent<Collider>());
            sphere.GetComponent<Renderer>().sharedMaterial = material;

            ApplySettings();
        }

        // インスペクターの値を、マテリアルとカメラに入れます。Play 中は毎フレーム呼びます。
        public void ApplySettings()
        {
            if (material == null) return;
            SetMode(material, mode);
            SetPartitioning(material, partitioning);
            material.SetFloat(TessellationUniformId, uniform);
            material.SetFloat(TessellationEdgeLengthId, edgeLength);
            viewCamera.transform.localPosition = new Vector3(0f, 0f, -cameraDistance);
            viewCamera.transform.localRotation = Quaternion.identity;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 画像のない、色だけのマテリアルを作ります。係数 1（分けない）、Uniform、fractional_odd から始めます。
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
            created.SetColor(WireframeColorId, new Color(0.08f, 0.1f, 0.16f));
            created.SetFloat(WireframeThicknessId, 1f);
            created.SetFloat(WireframeSmoothingId, 1f);
            created.SetFloat(TessellationUniformId, 1f);
            created.SetFloat(TessellationEdgeLengthId, 50f);
            SetMode(created, TessellationMode.Uniform);
            SetPartitioning(created, Partitioning.FractionalOdd);
            return created;
        }

        // KeywordEnum の欄は、インスペクターで変えたときにだけ Unity がキーワードを合わせてくれます。
        // スクリプトから変えるときは、欄の値と、選んだ選択肢のキーワードだけをオンにします。
        public static void SetMode(Material material, TessellationMode value) =>
            SetEnum(material, TessellationModeId, ModeKeywords, (int)value);

        public static void SetPartitioning(Material material, Partitioning value) =>
            SetEnum(material, PartitioningId, PartitioningKeywords, (int)value);

        static void SetEnum(Material material, int property, string[] keywords, int value)
        {
            material.SetFloat(property, value);
            for (int i = 0; i < keywords.Length; i++)
            {
                if (i == value) material.EnableKeyword(keywords[i]);
                else material.DisableKeyword(keywords[i]);
            }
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
