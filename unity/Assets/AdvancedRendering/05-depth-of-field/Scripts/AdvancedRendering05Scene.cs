// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 5 (Depth of Field). Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;
using UrpDepthOfField = UnityEngine.Rendering.Universal.DepthOfField;

namespace CSharpLearn.AdvancedRendering.DepthOfField
{
    // ぼかしをだれが掛けるかです。
    public enum DepthOfFieldSource
    {
        // 自作の DepthOfFieldEffect
        Mine = 0,
        // URP 標準の Depth of Field（Gaussian：始まりと終わりの距離で、奥だけをぼかす）
        UrpGaussian = 1,
        // URP 標準の Depth of Field（Bokeh：ピントの距離とレンズの値から、手前も奥もぼかす）
        UrpBokeh = 2,
    }

    // 市松模様の床の上に、手前から奥へ色の柱を並べ、奥に小さな光る球を並べる場面です。
    // 空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、カメラ（DepthOfFieldEffect 付き）・光・床・柱・球を作ります。
    // Universal Renderer アセットの Renderer Features に DepthOfFieldEffectFeature を足すと、カメラの値でぼけが掛かります。
    public sealed class AdvancedRendering05Scene : MonoBehaviour
    {
        public const string UnlitShaderName = "Universal Render Pipeline/Unlit";
        public const string LitShaderName = "Universal Render Pipeline/Lit";
        public static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");
        public static readonly int BaseMapId = Shader.PropertyToID("_BaseMap");
        public static readonly int SmoothnessId = Shader.PropertyToID("_Smoothness");

        // 柱を置く Z の位置です（カメラは Z = 0 から、少しだけ下を向いて +Z を見ます）。ピントの距離 6 の前後に並べます。
        public static readonly float[] PillarDepths = { 3f, 4.5f, 6f, 7.5f, 9.5f, 12f, 15f };
        // 柱の X の位置です。手前の左から奥の右へ、斜めに並べます。画面の上では、ほぼ同じ間隔で左から右へ並び、重なりません。
        public static readonly float[] PillarX = { -0.7f, -0.7f, -0.47f, 0f, 0.74f, 1.87f, 3.5f };
        public static readonly Color[] PillarColors =
        {
            new Color(0.9f, 0.3f, 0.25f), new Color(0.95f, 0.65f, 0.2f), new Color(0.35f, 0.8f, 0.4f), new Color(0.85f, 0.85f, 0.3f),
            new Color(0.25f, 0.7f, 0.85f), new Color(0.35f, 0.45f, 0.95f), new Color(0.65f, 0.4f, 0.9f),
        };
        public const float CameraHeight = 1.2f;
        public const float FocusDistance = 6f;

        public DepthOfFieldSource source = DepthOfFieldSource.Mine;

        readonly List<Object> owned = new List<Object>();
        readonly List<Transform> pillars = new List<Transform>();
        DepthOfFieldSource appliedSource = (DepthOfFieldSource)(-1);

        public Camera ViewCamera { get; private set; }
        public DepthOfFieldEffect Effect { get; private set; }
        public Volume UrpVolume { get; private set; }
        public UrpDepthOfField UrpSettings { get; private set; }
        public IReadOnlyList<Transform> Pillars => pillars;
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
            cameraObject.transform.localPosition = new Vector3(0f, CameraHeight, 0f);
            cameraObject.transform.localRotation = Quaternion.Euler(6f, 0f, 0f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.fieldOfView = 50f;
            ViewCamera.nearClipPlane = 0.1f;
            ViewCamera.farClipPlane = 60f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color(0.1f, 0.12f, 0.17f);
            ViewCamera.allowHDR = true;
            // 深度の画像は、MSAA（1画素を何点かで描く仕組み）を使うと色の画像と1画素ずつ合わなくなります。原文と同じく切ります。
            ViewCamera.allowMSAA = false;
            Effect = cameraObject.AddComponent<DepthOfFieldEffect>();
            Effect.focusDistance = FocusDistance;
            Effect.focusRange = 3f;
            Effect.bokehRadius = 4f;

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(40f, -35f, 0f);
            var mainLight = lightObject.GetComponent<Light>();
            mainLight.type = LightType.Directional;
            mainLight.shadows = LightShadows.Soft;

            Texture2D checker = Register(CreateChecker(64, 8));
            Material floor = Register(NewLitMaterial(Color.white, 0.2f, "Floor"));
            floor.SetTexture(BaseMapId, checker);
            floor.SetTextureScale(BaseMapId, new Vector2(6f, 12f));
            GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "Floor";
            ground.transform.SetParent(transform, false);
            ground.transform.localPosition = new Vector3(0f, 0f, 12f);
            ground.transform.localScale = new Vector3(1.6f, 1f, 3.2f);
            DestroyResource(ground.GetComponent<Collider>());
            ground.GetComponent<Renderer>().sharedMaterial = floor;

            for (int i = 0; i < PillarDepths.Length; i++)
            {
                Material material = Register(NewLitMaterial(PillarColors[i], 0.4f, $"Pillar {PillarDepths[i]}"));
                GameObject pillar = GameObject.CreatePrimitive(PrimitiveType.Cube);
                pillar.name = $"Pillar at {PillarDepths[i]}";
                pillar.transform.SetParent(transform, false);
                pillar.transform.localPosition = new Vector3(PillarX[i], 0.9f, PillarDepths[i]);
                pillar.transform.localScale = new Vector3(0.35f, 1.8f, 0.35f);
                DestroyResource(pillar.GetComponent<Collider>());
                pillar.GetComponent<Renderer>().sharedMaterial = material;
                pillars.Add(pillar.transform);
            }

            // 奥の小さな光る球です。ピントの外で、丸いボケになります。
            for (int i = 0; i < 7; i++)
            {
                Material glow = Register(NewGlowMaterial(new Color(1f, 0.8f, 0.5f), 12f));
                GameObject dot = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                dot.name = $"Light dot {i}";
                dot.transform.SetParent(transform, false);
                dot.transform.localPosition = new Vector3((i - 3) * 1.6f, 2.4f + (i % 2) * 0.8f, 22f);
                dot.transform.localScale = Vector3.one * 0.3f;
                DestroyResource(dot.GetComponent<Collider>());
                var renderer = dot.GetComponent<Renderer>();
                renderer.sharedMaterial = glow;
                renderer.shadowCastingMode = ShadowCastingMode.Off;
            }

            // URP 標準の Depth of Field です。最初は止めておき、source で切り替えます。
            var volumeObject = new GameObject("URP Depth of Field Volume");
            volumeObject.transform.SetParent(transform, false);
            UrpVolume = volumeObject.AddComponent<Volume>();
            UrpVolume.isGlobal = true;
            VolumeProfile profile = Register(ScriptableObject.CreateInstance<VolumeProfile>());
            UrpSettings = Register(profile.Add<UrpDepthOfField>(true));
            // Gaussian：ピントの距離の少し先からぼけ始め、遠いほど強くぼかします（手前はぼかしません）。
            UrpSettings.gaussianStart.value = FocusDistance + 1f;
            UrpSettings.gaussianEnd.value = FocusDistance + 10f;
            UrpSettings.gaussianMaxRadius.value = 1.5f;
            // Bokeh：ピントの距離・絞り（F 値）・焦点距離から、ぼけの大きさを決めます。
            UrpSettings.focusDistance.value = FocusDistance;
            UrpSettings.aperture.value = 1f;
            UrpSettings.focalLength.value = 50f;
            UrpVolume.sharedProfile = profile;

            ApplySettings();
        }

        // source に合わせて、自作のぼかしか、URP 標準の Depth of Field の1つだけを使います。
        public void ApplySettings()
        {
            if (ViewCamera == null) return;
            appliedSource = source;
            bool urp = source != DepthOfFieldSource.Mine;
            Effect.enabled = !urp;
            UrpVolume.enabled = urp;
            UrpSettings.mode.value = source == DepthOfFieldSource.UrpBokeh ? DepthOfFieldMode.Bokeh : DepthOfFieldMode.Gaussian;
            // URP 標準の Depth of Field は、カメラの Post Processing がオンのときだけ掛かります。
            ViewCamera.GetUniversalAdditionalCameraData().renderPostProcessing = urp;
        }

        T Register<T>(T resource) where T : Object
        {
            owned.Add(resource);
            return resource;
        }

        // 光を受けずに、色 × 明るさ で光る球のマテリアルです（第4回と同じく、値をそのまま入れます）。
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

        public static Material NewLitMaterial(Color color, float smoothness, string objectName)
        {
            Shader found = Shader.Find(LitShaderName);
            if (found == null) throw new InvalidOperationException($"シェーダー {LitShaderName} が見つかりません。URP のプロジェクトで開いてください。");
            var created = new Material(found) { name = objectName };
            created.SetColor(BaseColorId, color);
            created.SetFloat(SmoothnessId, smoothness);
            return created;
        }

        // 明るい灰色と暗い灰色の市松模様です。くっきりした境目が多いので、ぼけ方が分かりやすくなります。
        public static Texture2D CreateChecker(int size, int cells)
        {
            var created = new Texture2D(size, size, TextureFormat.RGBA32, true)
            {
                name = "Checker",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
                anisoLevel = 4,
            };
            var pixels = new Color[size * size];
            int cell = size / cells;
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool light = ((x / cell) + (y / cell)) % 2 == 0;
                    pixels[y * size + x] = light ? new Color(0.6f, 0.62f, 0.64f) : new Color(0.22f, 0.24f, 0.27f);
                }
            }
            created.SetPixels(pixels);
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
            foreach (Object resource in owned) DestroyResource(resource);
            owned.Clear();
        }
    }
}
