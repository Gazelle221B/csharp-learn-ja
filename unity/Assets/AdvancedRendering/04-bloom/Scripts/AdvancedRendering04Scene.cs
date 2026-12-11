// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 4 (Bloom). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;
using UrpBloom = UnityEngine.Rendering.Universal.Bloom;

namespace CSharpLearn.AdvancedRendering.Bloom
{
    // 暗い床の上に、明るさの違う光る球を5つ並べる場面です。球の明るさは 0.5, 1, 1.5, 3, 6 で、1 より明るい色は HDR でしか作れません。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ（BloomEffect 付き）・光・床・球を作ります。
    // Universal Renderer アセットの Renderer Features に BloomEffectFeature を足すと、カメラの BloomEffect の値で Bloom が掛かります。
    // useUrpBloom をオンにすると、自作の Bloom を止め、URP 標準の Bloom（Volume）に切り替えて見比べられます。
    public sealed class AdvancedRendering04Scene : MonoBehaviour
    {
        public const string UnlitShaderName = "Universal Render Pipeline/Unlit";
        public const string LitShaderName = "Universal Render Pipeline/Lit";
        public static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");

        // 球の明るさ（画面に出る値）です。1 以下の球は、しきい値 1 ではにじみません。
        public static readonly float[] Brightness = { 0.5f, 1f, 1.5f, 3f, 6f };
        public static readonly Color GlowColor = new Color(1f, 0.72f, 0.42f);

        // オンにすると、自作の Bloom を止め、URP 標準の Bloom（Volume の Bloom）を使います。
        public bool useUrpBloom;

        readonly List<Object> owned = new List<Object>();
        readonly List<Renderer> spheres = new List<Renderer>();
        bool appliedUrp;

        public Camera ViewCamera { get; private set; }
        public BloomEffect Effect { get; private set; }
        public Volume UrpVolume { get; private set; }
        public UrpBloom UrpBloomSettings { get; private set; }
        public IReadOnlyList<Renderer> Spheres => spheres;
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            if (appliedUrp != useUrpBloom) ApplySettings();
        }

        public void Build()
        {
            if (ViewCamera != null) return;
            if (GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset pipeline && !pipeline.supportsHDR)
            {
                Debug.LogWarning("URP アセットの HDR がオフです。1 より明るい色が 1 で止まり、しきい値 1 ではにじみません。");
            }

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.6f, -7.6f);
            cameraObject.transform.localRotation = Quaternion.Euler(10f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 45f;
            ViewCamera.nearClipPlane = 0.1f;
            ViewCamera.farClipPlane = 60f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.02f, 0.025f, 0.04f);
            // 1 より明るい色を、カメラの色の画像に残します（URP アセットの HDR もオンにしておきます）。
            ViewCamera.allowHDR = true;
            ViewCamera.allowMSAA = false;
            Effect = cameraObject.AddComponent<BloomEffect>();

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(50f, -30f, 0f);
            var mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.intensity = 0.25f;
            mainLight.shadows = LightShadows.Soft;

            Material floor = Register(NewLitMaterial(new Color(0.16f, 0.17f, 0.2f), 0.6f));
            GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "Floor";
            ground.transform.SetParent(transform, false);
            ground.transform.localScale = new Vector3(2f, 1f, 2f);
            DestroyResource(ground.GetComponent<Collider>());
            ground.GetComponent<Renderer>().sharedMaterial = floor;

            for (int i = 0; i < Brightness.Length; i++)
            {
                Material glow = Register(NewGlowMaterial(GlowColor, Brightness[i]));
                GameObject sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                sphere.name = $"Glow {Brightness[i]}";
                sphere.transform.SetParent(transform, false);
                sphere.transform.localPosition = new Vector3((i - 2) * 1.4f, 0.5f, 0f);
                sphere.transform.localScale = Vector3.one * 0.8f;
                DestroyResource(sphere.GetComponent<Collider>());
                var renderer = sphere.GetComponent<Renderer>();
                renderer.sharedMaterial = glow;
                renderer.shadowCastingMode = ShadowCastingMode.Off;
                spheres.Add(renderer);
            }

            // URP 標準の Bloom です。最初は止めておき、useUrpBloom で切り替えます。
            var volumeObject = new GameObject("URP Bloom Volume");
            volumeObject.transform.SetParent(transform, false);
            UrpVolume = volumeObject.AddComponent<Volume>();
            UrpVolume.isGlobal = true;
            VolumeProfile profile = Register(ScriptableObject.CreateInstance<VolumeProfile>());
            UrpBloomSettings = profile.Add<UrpBloom>(true);
            UrpBloomSettings.threshold.value = 1f;
            UrpBloomSettings.intensity.value = 1f;
            UrpVolume.sharedProfile = profile;
            // Volume.sharedProfile の中に作った Bloom の設定も、消す物に入れます。
            Register(UrpBloomSettings);

            ApplySettings();
        }

        // useUrpBloom に合わせて、自作の Bloom と URP 標準の Bloom のどちらか1つだけを使います。
        public void ApplySettings()
        {
            if (ViewCamera == null) return;
            appliedUrp = useUrpBloom;
            Effect.enabled = !useUrpBloom;
            UrpVolume.enabled = useUrpBloom;
            // URP 標準の Bloom は、カメラの Post Processing がオンのときだけ掛かります。
            ViewCamera.GetUniversalAdditionalCameraData().renderPostProcessing = useUrpBloom;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 光を受けずに、決まった明るさで光る球のマテリアルです。色 × 明るさ を、色の空間の変換なしで渡します
        // （SetColor は Linear のとき色を変換するので、SetVector で値をそのまま入れます）。
        // テストと撮影もこの関数で作ります（消すのは呼んだ側です）。
        public static Material NewGlowMaterial(Color color, float brightness)
        {
            Shader found = Shader.Find(UnlitShaderName);
            if (found == null) throw new InvalidOperationException($"シェーダー {UnlitShaderName} が見つかりません。URP のプロジェクトで開いてください。");
            var created = new Material(found) { name = $"Glow {brightness}" };
            SetGlow(created, color, brightness);
            return created;
        }

        // シェーダーが「色 × 明るさ」をそのまま出すように、_BaseColor に値を入れます。
        // _BaseColor は色の値なので、Linear のプロジェクトでは Unity がシェーダーへ渡す前に Gamma から Linear へ変換します
        // （0.9 は約 0.79 に、4 は約 25 になります）。そこで Linear のときだけ、先に逆向き（Linear から Gamma）へ変換しておきます。
        public static void SetGlow(Material material, Color color, float brightness)
        {
            var value = new Vector4(color.r * brightness, color.g * brightness, color.b * brightness, 1f);
            if (QualitySettings.activeColorSpace == ColorSpace.Linear)
            {
                value.x = Mathf.LinearToGammaSpace(value.x);
                value.y = Mathf.LinearToGammaSpace(value.y);
                value.z = Mathf.LinearToGammaSpace(value.z);
            }
            material.SetVector(BaseColorId, value);
        }

        public static Material NewLitMaterial(Color color, float smoothness)
        {
            Shader found = Shader.Find(LitShaderName);
            if (found == null) throw new InvalidOperationException($"シェーダー {LitShaderName} が見つかりません。URP のプロジェクトで開いてください。");
            var created = new Material(found) { name = "Floor" };
            created.SetColor(BaseColorId, color);
            created.SetFloat(SmoothnessId, smoothness);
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
