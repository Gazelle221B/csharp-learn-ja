// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 6 (FXAA). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace CSharpLearn.AdvancedRendering.Fxaa
{
    // ギザギザをだれがなめらかにするかです。
    public enum AntiAliasingSource
    {
        // 自作の FxaaEffect
        ThisLesson = 0,
        // なめらかにしない
        None = 1,
        // URP 標準：カメラの Anti-aliasing を FXAA にする
        UrpFxaa = 2,
        // URP 標準：カメラの Anti-aliasing を SMAA にする
        UrpSmaa = 3,
        // URP 標準：MSAA（URP アセットの Anti Aliasing (MSAA) が 2x 以上のときだけ効きます）
        Msaa = 4,
    }

    // 暗い床の上に、細い棒・斜めの板・球・明るさの近い箱を並べる場面です。斜めの縁や細い形ほど、ギザギザが目立ちます。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ（FxaaEffect 付き）・光・床・物を作ります。
    // Universal Renderer アセットの Renderer Features に FxaaEffectFeature を足すと、カメラの FxaaEffect の値で FXAA が掛かります。
    public sealed class AdvancedRendering06Scene : MonoBehaviour
    {
        public const string LitShaderName = "Universal Render Pipeline/Lit";
        public static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");

        public AntiAliasingSource source = AntiAliasingSource.ThisLesson;

        readonly List<Object> owned = new List<Object>();
        AntiAliasingSource appliedSource = (AntiAliasingSource)(-1);

        public Camera ViewCamera { get; private set; }
        public FxaaEffect Effect { get; private set; }
        public IReadOnlyList<Object> OwnedResources => owned;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            if (appliedSource != source) ApplySettings();
        }

        public void Build()
        {
            if (ViewCamera != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.7f, -6.2f);
            cameraObject.transform.localRotation = Quaternion.Euler(14f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 45f;
            ViewCamera.nearClipPlane = 0.1f;
            ViewCamera.farClipPlane = 60f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.62f, 0.7f, 0.8f);
            Effect = cameraObject.AddComponent<FxaaEffect>();

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(45f, -35f, 0f);
            var mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.intensity = 1.1f;
            mainLight.shadows = LightShadows.Hard;

            // 床：暗い灰色です。明るい物との境目は、差が大きいので処理されます。
            Primitive(PrimitiveType.Plane, "Floor", new Color(0.18f, 0.19f, 0.22f), Vector3.zero, Quaternion.identity, new Vector3(2f, 1f, 2f));

            // 細い棒：少しずつ傾けて並べます。1 画素より細い所は、途切れ途切れに見えます。
            for (int i = 0; i < 5; i++)
            {
                float angle = -24f + i * 12f;
                Primitive(PrimitiveType.Cube, $"Pole {i}", new Color(0.95f, 0.93f, 0.85f),
                    new Vector3(-2.6f + i * 0.35f, 1.1f, 0.6f), Quaternion.Euler(0f, 0f, angle), new Vector3(0.04f, 2.2f, 0.04f));
            }

            // 斜めの板：まっすぐな長い縁は、階段のような段差になります。
            Primitive(PrimitiveType.Cube, "Slanted board", new Color(0.92f, 0.55f, 0.18f),
                new Vector3(0.1f, 0.9f, 1.2f), Quaternion.Euler(0f, 18f, 28f), new Vector3(2.2f, 0.5f, 0.1f));

            // 球：曲がった縁です。
            Primitive(PrimitiveType.Sphere, "Sphere", new Color(0.85f, 0.88f, 0.95f), new Vector3(1.9f, 0.7f, 0.4f), Quaternion.identity, Vector3.one * 1.4f);

            // 明るさの近い箱：床との差が小さいので、しきい値しだいで処理されません。
            Primitive(PrimitiveType.Cube, "Low contrast box", new Color(0.24f, 0.25f, 0.29f),
                new Vector3(-1.2f, 0.35f, -1.2f), Quaternion.Euler(0f, 35f, 0f), new Vector3(0.7f, 0.7f, 0.7f));

            ApplySettings();
        }

        // source に合わせて、自作の FXAA・URP の FXAA・URP の SMAA・MSAA のどれか1つだけを使います。
        public void ApplySettings()
        {
            if (ViewCamera == null) return;
            appliedSource = source;
            var data = ViewCamera.GetUniversalAdditionalCameraData();
            Effect.enabled = source == AntiAliasingSource.ThisLesson;
            ViewCamera.allowMSAA = source == AntiAliasingSource.Msaa;
            data.antialiasing = source switch
            {
                AntiAliasingSource.UrpFxaa => AntialiasingMode.FastApproximateAntialiasing,
                AntiAliasingSource.UrpSmaa => AntialiasingMode.SubpixelMorphologicalAntiAliasing,
                _ => AntialiasingMode.None,
            };
            data.antialiasingQuality = AntialiasingQuality.High;
            // URP の FXAA と SMAA は、カメラの Post Processing がオンのときだけ掛かります。
            data.renderPostProcessing = source == AntiAliasingSource.UrpFxaa || source == AntiAliasingSource.UrpSmaa;
            if (source == AntiAliasingSource.Msaa &&
                GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset pipeline && pipeline.msaaSampleCount <= 1)
            {
                Debug.LogWarning("URP アセットの Anti Aliasing (MSAA) が Disabled です。2x 以上にしないと、MSAA は掛かりません。");
            }
        }

        GameObject Primitive(PrimitiveType type, string name, Color color, Vector3 position, Quaternion rotation, Vector3 scale)
        {
            GameObject created = GameObject.CreatePrimitive(type);
            created.name = name;
            created.transform.SetParent(transform, false);
            created.transform.localPosition = position;
            created.transform.localRotation = rotation;
            created.transform.localScale = scale;
            DestroyResource(created.GetComponent<Collider>());
            created.GetComponent<Renderer>().sharedMaterial = Register(NewLitMaterial(color, 0.3f));
            return created;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        public static Material NewLitMaterial(Color color, float smoothness)
        {
            Shader found = Shader.Find(LitShaderName);
            if (found == null) throw new InvalidOperationException($"シェーダー {LitShaderName} が見つかりません。URP のプロジェクトで開いてください。");
            var created = new Material(found) { name = "Advanced Rendering 06" };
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
