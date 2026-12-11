// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.AdvancedRendering.TriplanarMapping
{
    // 確かめるための表示です（シェーダーの Debug View と同じ並び）。
    public enum TriplanarDebugView
    {
        Off = 0,
        // 3つの重みを、X は赤、Y は緑、Z は青で見せます。
        Weights = 1,
        // 光を当てずに、混ぜた模様の色だけを見せます。
        Albedo = 2,
    }

    // 草の地面の上に、球・傾けた箱・横に引き伸ばした箱・円柱を置く場面です。どの物にも UV を使わず、同じマテリアルで模様を映します。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ・光・地面・物と、模様の画像を作ります。
    // この部品の値を Play 中に変えると、マテリアルの値も変わります。
    public sealed class AdvancedRendering07Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/AdvancedRendering/07 Triplanar Mapping";
        public static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        public static readonly int MohsMapId = Shader.PropertyToID("_MOHSMap");
        public static readonly int NormalMapId = Shader.PropertyToID("_NormalMap");
        public static readonly int TopMainTexId = Shader.PropertyToID("_TopMainTex");
        public static readonly int TopMohsMapId = Shader.PropertyToID("_TopMOHSMap");
        public static readonly int TopNormalMapId = Shader.PropertyToID("_TopNormalMap");
        public static readonly int MapScaleId = Shader.PropertyToID("_MapScale");
        public static readonly int BlendOffsetId = Shader.PropertyToID("_BlendOffset");
        public static readonly int BlendExponentId = Shader.PropertyToID("_BlendExponent");
        public static readonly int BlendHeightStrengthId = Shader.PropertyToID("_BlendHeightStrength");
        public static readonly int SeparateTopMapsId = Shader.PropertyToID("_SeparateTopMaps");
        public static readonly int DebugId = Shader.PropertyToID("_Debug");
        public const string SeparateTopMapsKeyword = "_SEPARATE_TOP_MAPS";
        static readonly string[] DebugKeywords = { "_DEBUG_OFF", "_DEBUG_WEIGHTS", "_DEBUG_ALBEDO" };
        // 金属 0・くぼみなし（1）・高さ 0.5・なめらかさ 0.3 の MOHS と、傾きのない法線（R 0.5・G 0.5・B 1）です。
        public static readonly Color PlainMohs = new Color(0f, 1f, 0.5f, 0.3f);
        public static readonly Color FlatNormal = new Color(0.5f, 0.5f, 1f, 1f);

        // 世界の長さ 1 に、模様をいくつ並べるかです。
        public float mapScale = 0.5f;
        [Range(0f, 0.5f)] public float blendOffset = 0.25f;
        [Range(1f, 8f)] public float blendExponent = 2f;
        [Range(0f, 0.99f)] public float blendHeightStrength = 0.5f;
        // 上を向いた面だけ、草の画像を使います。
        public bool separateTopMaps = true;
        // 石の代わりに、向きを確かめる「F」の画像を使います。
        public bool useTestPattern;
        public TriplanarDebugView debugView;

        readonly List<Object> owned = new List<Object>();
        Texture2D testPattern, plainMohs, flatNormals;
        (Texture2D albedo, Texture2D mohs, Texture2D normal) stones, grass;

        public Camera ViewCamera { get; private set; }
        public Material TriplanarMaterial { get; private set; }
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
            if (ViewCamera != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 3.2f, -7.4f);
            cameraObject.transform.localRotation = Quaternion.Euler(20f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 45f;
            ViewCamera.nearClipPlane = 0.1f;
            ViewCamera.farClipPlane = 60f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.55f, 0.66f, 0.8f);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(42f, -40f, 0f);
            var mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.intensity = 1.2f;
            mainLight.shadows = LightShadows.Soft;

            testPattern = Register(TriplanarTextures.TestPattern());
            plainMohs = Register(TriplanarTextures.Solid(PlainMohs, true, "Plain MOHS"));
            flatNormals = Register(TriplanarTextures.Solid(FlatNormal, true, "Flat normals"));
            stones = TriplanarTextures.Stones();
            grass = TriplanarTextures.Grass();
            Register(stones.albedo);
            Register(stones.mohs);
            Register(stones.normal);
            Register(grass.albedo);
            Register(grass.mohs);
            Register(grass.normal);

            TriplanarMaterial = Register(NewMaterial());
            ApplySettings();

            // どの物も同じマテリアルです。物の UV は使いません。
            Primitive(PrimitiveType.Cube, "Ground", new Vector3(0f, -0.5f, 1f), Quaternion.identity, new Vector3(12f, 1f, 9f));
            Primitive(PrimitiveType.Sphere, "Sphere", new Vector3(-2.6f, 1f, 0.6f), Quaternion.identity, Vector3.one * 2f);
            Primitive(PrimitiveType.Cube, "Tilted box", new Vector3(0f, 0.9f, 1.4f), Quaternion.Euler(20f, 35f, 15f), Vector3.one * 1.6f);
            Primitive(PrimitiveType.Cube, "Stretched box", new Vector3(2.6f, 0.5f, 0.2f), Quaternion.Euler(0f, -20f, 0f), new Vector3(2.6f, 1f, 0.8f));
            Primitive(PrimitiveType.Cylinder, "Cylinder", new Vector3(2.9f, 1f, 2.8f), Quaternion.identity, new Vector3(1.2f, 1f, 1.2f));
        }

        // この部品の値を、マテリアルへ写します。
        public void ApplySettings()
        {
            if (TriplanarMaterial == null) return;
            if (useTestPattern)
            {
                SetMaps(TriplanarMaterial, testPattern, plainMohs, flatNormals);
            }
            else
            {
                SetMaps(TriplanarMaterial, stones.albedo, stones.mohs, stones.normal);
            }
            SetTopMaps(TriplanarMaterial, separateTopMaps, grass.albedo, grass.mohs, grass.normal);
            SetBlend(TriplanarMaterial, mapScale, blendOffset, blendExponent, blendHeightStrength);
            SetDebugView(TriplanarMaterial, debugView);
        }

        void Primitive(PrimitiveType type, string name, Vector3 position, Quaternion rotation, Vector3 scale)
        {
            GameObject created = GameObject.CreatePrimitive(type);
            created.name = name;
            created.transform.SetParent(transform, false);
            created.transform.localPosition = position;
            created.transform.localRotation = rotation;
            created.transform.localScale = scale;
            DestroyResource(created.GetComponent<Collider>());
            created.GetComponent<Renderer>().sharedMaterial = TriplanarMaterial;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // ---- マテリアルの値を変える関数です。テストと撮影でも使います（作ったマテリアルを消すのは呼んだ側です）-----------

        public static Material NewMaterial()
        {
            Shader found = Shader.Find(ShaderName);
            if (found == null) throw new InvalidOperationException($"シェーダー {ShaderName} が見つかりません。");
            return new Material(found) { name = "Triplanar" };
        }

        public static void SetMaps(Material material, Texture albedo, Texture mohs, Texture normal)
        {
            material.SetTexture(MainTexId, albedo);
            material.SetTexture(MohsMapId, mohs);
            material.SetTexture(NormalMapId, normal);
        }

        public static void SetTopMaps(Material material, bool enabled, Texture albedo, Texture mohs, Texture normal)
        {
            material.SetFloat(SeparateTopMapsId, enabled ? 1f : 0f);
            if (enabled) material.EnableKeyword(SeparateTopMapsKeyword);
            else material.DisableKeyword(SeparateTopMapsKeyword);
            material.SetTexture(TopMainTexId, albedo);
            material.SetTexture(TopMohsMapId, mohs);
            material.SetTexture(TopNormalMapId, normal);
        }

        public static void SetBlend(Material material, float mapScale, float offset, float exponent, float heightStrength)
        {
            material.SetFloat(MapScaleId, mapScale);
            material.SetFloat(BlendOffsetId, offset);
            material.SetFloat(BlendExponentId, exponent);
            material.SetFloat(BlendHeightStrengthId, heightStrength);
        }

        public static void SetDebugView(Material material, TriplanarDebugView view)
        {
            material.SetFloat(DebugId, (float)view);
            for (int i = 0; i < DebugKeywords.Length; i++)
            {
                if (i == (int)view) material.EnableKeyword(DebugKeywords[i]);
                else material.DisableKeyword(DebugKeywords[i]);
            }
        }

        // シェーダーの GetTriplanarWeights と同じ計算です（高さはどれも同じとします）。図とテストで使います。
        public static Vector3 Weights(Vector3 normal, float offset, float exponent)
        {
            var w = new Vector3(Mathf.Abs(normal.x), Mathf.Abs(normal.y), Mathf.Abs(normal.z));
            w = new Vector3(Mathf.Clamp01(w.x - offset), Mathf.Clamp01(w.y - offset), Mathf.Clamp01(w.z - offset));
            w = new Vector3(Mathf.Pow(w.x, exponent), Mathf.Pow(w.y, exponent), Mathf.Pow(w.z, exponent));
            return w / (w.x + w.y + w.z);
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
