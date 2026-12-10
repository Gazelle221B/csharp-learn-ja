// Adapted from Jasper Flick, Catlike Coding Rendering 4. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.TheFirstLight
{
    public enum ShadingMode
    {
        PBR = 0,
        BlinnPhong = 1,
        Diffuse = 2,
        Normals = 3,
    }

    // 空のゲームオブジェクトに付けて Play を押すと、平行光 1 つで照らした球・楕円体・立方体を描きます。
    public sealed class Rendering04Scene : MonoBehaviour
    {
        public const string ShaderName = "Custom/Rendering/04 My First Lighting Shader";

        static readonly string[] ModeKeywords =
        {
            "_SHADINGMODE_PBR", "_SHADINGMODE_BLINNPHONG", "_SHADINGMODE_DIFFUSE", "_SHADINGMODE_NORMALS",
        };
        static readonly int TintId = Shader.PropertyToID("_Tint");
        static readonly int MainTexId = Shader.PropertyToID("_MainTex");
        static readonly int MetallicId = Shader.PropertyToID("_Metallic");
        static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");
        static readonly int ShadingModeId = Shader.PropertyToID("_ShadingMode");

        public ShadingMode shadingMode = ShadingMode.PBR;
        public Color tint = new Color(0.95f, 0.55f, 0.3f, 1f);
        [Range(0f, 1f)] public float metallic = 0f;
        [Range(0f, 1f)] public float smoothness = 0.6f;
        // 平行光の回転（オイラー角）。光は回転後の前方 (+Z) へ進みます。
        public Vector3 lightDirection = new Vector3(40f, -30f, 0f);
        public Color lightColor = Color.white;
        [Range(0f, 3f)] public float lightIntensity = 1f;
        // 中央の球に掛ける非一様な拡大縮小です。
        public Vector3 nonUniformScale = new Vector3(1.8f, 0.65f, 1f);
        // 指定すると自作の代わりに使います。こちらで作った物ではないので破棄しません。
        public Texture2D albedoTexture;
        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        readonly List<Object> owned = new List<Object>();
        Texture2D ownedAlbedo;

        public Camera ViewCamera { get; private set; }
        public Light MainLight { get; private set; }
        public Renderer SphereRenderer { get; private set; }
        public Renderer EllipsoidRenderer { get; private set; }
        public Renderer CubeRenderer { get; private set; }
        public Material SurfaceMaterial { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void OnValidate()
        {
            if (Application.isPlaying && SurfaceMaterial != null) ApplySettings();
        }

        public static Rendering04Scene Create(ShadingMode mode = ShadingMode.PBR, float metallic = 0f,
            float smoothness = 0.6f, Texture2D albedoTexture = null)
        {
            var root = new GameObject("Rendering 04");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering04Scene>();
            scene.shadingMode = mode;
            scene.metallic = metallic;
            scene.smoothness = smoothness;
            scene.albedoTexture = albedoTexture;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (SurfaceMaterial != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 0.9f, -9f);
            cameraObject.transform.localRotation = Quaternion.Euler(5f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 40f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            MainLight = lightObject.GetComponent<Light>();
            MainLight.type = LightType.Directional;
            MainLight.shadows = LightShadows.None;
            // URP は一番明るい平行光か RenderSettings.sun を「メインの光」にします。
            RenderSettings.sun = MainLight;

            SurfaceMaterial = CreateMaterial(shadingMode, tint, metallic, smoothness, null);
            SphereRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(-2.3f, 0.5f, 0f), Vector3.zero, Vector3.one * 1.5f);
            EllipsoidRenderer = CreateShape(PrimitiveType.Sphere, new Vector3(0f, 0.5f, 0f), Vector3.zero, nonUniformScale);
            CubeRenderer = CreateShape(PrimitiveType.Cube, new Vector3(2.3f, 0.5f, 0f), new Vector3(-25f, 35f, 0f),
                Vector3.one * 1.05f);
            ApplySettings();
        }

        Renderer CreateShape(PrimitiveType type, Vector3 position, Vector3 euler, Vector3 scale)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localRotation = Quaternion.Euler(euler);
            shape.transform.localScale = scale;
            DestroyResource(shape.GetComponent<Collider>());
            var shapeRenderer = shape.GetComponent<Renderer>();
            shapeRenderer.sharedMaterial = SurfaceMaterial;
            return shapeRenderer;
        }

        // 今の設定を、自分で作ったマテリアルと光、中央の楕円体へ書き込みます。
        public void ApplySettings()
        {
            if (SurfaceMaterial == null) return;
            if (albedoTexture == null && ownedAlbedo == null) ownedAlbedo = CreateAlbedoTexture();
            SurfaceMaterial.SetTexture(MainTexId, albedoTexture != null ? albedoTexture : ownedAlbedo);
            SurfaceMaterial.SetColor(TintId, tint);
            SurfaceMaterial.SetFloat(MetallicId, metallic);
            SurfaceMaterial.SetFloat(SmoothnessId, smoothness);
            SetShadingMode(SurfaceMaterial, shadingMode);

            MainLight.transform.localRotation = Quaternion.Euler(lightDirection);
            MainLight.color = lightColor;
            MainLight.intensity = lightIntensity;
            if (EllipsoidRenderer != null) EllipsoidRenderer.transform.localScale = nonUniformScale;
        }

        // キーワードを 1 つだけ有効にすると、シェーダーの #if の行き先が切り替わります。
        public static void SetShadingMode(Material target, ShadingMode mode)
        {
            target.SetFloat(ShadingModeId, (float)mode);
            for (int i = 0; i < ModeKeywords.Length; i++)
            {
                if (i == (int)mode) target.EnableKeyword(ModeKeywords[i]);
                else target.DisableKeyword(ModeKeywords[i]);
            }
        }

        // 作ったマテリアルは、このコンポーネントが破棄するときに一緒に片付けます。
        public Material CreateMaterial(ShadingMode mode, Color tint, float metallic, float smoothness, Texture2D albedo)
        {
            Shader found = shader != null ? shader : Shader.Find(ShaderName);
            if (found == null)
            {
                throw new InvalidOperationException(
                    $"シェーダー {ShaderName} が見つかりません。Shaders フォルダーもコピーしてください。");
            }
            var created = new Material(found) { name = "Rendering 04 Material" };
            owned.Add(created);
            created.SetColor(TintId, tint);
            if (albedo != null) created.SetTexture(MainTexId, albedo);
            created.SetFloat(MetallicId, metallic);
            created.SetFloat(SmoothnessId, smoothness);
            SetShadingMode(created, mode);
            return created;
        }

        // 表面の地の色（アルベド）用の、ごく薄い格子模様です。色は Tint で付けます。
        public Texture2D CreateAlbedoTexture(int size = 64)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Rendering 04 Albedo",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
            };
            owned.Add(created);
            var pixels = new Color32[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool line = x % (size / 8) == 0 || y % (size / 8) == 0;
                    byte value = (byte)(line ? 205 : 255);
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
            if (RenderSettings.sun == MainLight) RenderSettings.sun = null;
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
