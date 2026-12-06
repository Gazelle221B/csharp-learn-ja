using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.MultipleCameras
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public CustomRenderPipelineAsset SourcePipeline;

        readonly List<Material> materials = new();
        CustomRenderPipelineAsset pipeline;
        PostFXSettings post;
        Camera sceneCamera, secondCamera, monitorCamera;
        RenderTexture monitorTexture;
        PostFXSettings alternatePost;
        GameObject monitorScreen, portrait;
        Transform stage;
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, previousLinearIntensity, switched;
        int shown = -1;

        void OnEnable()
        {
            if (!Application.isPlaying) return;
            if (SourcePipeline == null || SourcePipeline.PostFX == null)
            {
                Debug.LogError("Assign the lesson's CustomRenderPipeline asset with its Post FX settings.", this);
                return;
            }
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            previousLinearIntensity = GraphicsSettings.lightsUseLinearIntensity;
            try
            {
                pipeline = Instantiate(SourcePipeline);
                post = Instantiate(SourcePipeline.PostFX);
                pipeline.PostFX = post;
                BuildStage();
                ApplyPresentation();
                switched = true;
                GraphicsSettings.defaultRenderPipeline = pipeline;
                QualitySettings.renderPipeline = pipeline;
            }
            catch
            {
                OnDisable();
                throw;
            }
        }

        void Update()
        {
            if (post != null && shown != Presentation) ApplyPresentation();
        }

        void OnDisable()
        {
            if (stage != null) stage.gameObject.SetActive(false);
            if (switched)
            {
                GraphicsSettings.defaultRenderPipeline = previousDefault;
                QualitySettings.renderPipeline = previousQuality;
                GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
                GraphicsSettings.lightsUseLinearIntensity = previousLinearIntensity;
                switched = false;
            }
            if (stage != null) Destroy(stage.gameObject);
            foreach (var material in materials) Destroy(material);
            materials.Clear();
            if (monitorTexture != null) { monitorTexture.Release(); Destroy(monitorTexture); }
            if (alternatePost != null) Destroy(alternatePost);
            if (post != null) Destroy(post);
            if (pipeline != null) Destroy(pipeline);
            post = null;
            pipeline = null;
            stage = null;
        }

        void ApplyPresentation()
        {
            shown = Presentation;
            sceneCamera.allowHDR = true;
            sceneCamera.rect = new Rect(0, 0, 1, 1);
            secondCamera.enabled = shown != 0;
            monitorCamera.enabled = shown == 0;
            monitorScreen.SetActive(shown == 0);
            portrait.SetActive(shown == 2);
            post.ToneMapping = PostFXSettings.ToneMappingMode.Neutral;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            var first = sceneCamera.GetComponent<CustomRenderPipelineCamera>().Settings;
            var second = secondCamera.GetComponent<CustomRenderPipelineCamera>().Settings;
            first.RenderingLayerMask = uint.MaxValue;
            second.RenderingLayerMask = uint.MaxValue;
            first.MaskLights = second.MaskLights = false;
            second.FinalBlend = new CameraSettings.FinalBlendMode { Source = BlendMode.One, Destination = BlendMode.Zero };
            secondCamera.clearFlags = CameraClearFlags.Color;
            secondCamera.backgroundColor = new Color(0.12f, 0.18f, 0.25f);
            secondCamera.cullingMask = ~(1 << 3);
            secondCamera.transform.position = new Vector3(-8f, 5.8f, -10f);
            secondCamera.transform.LookAt(new Vector3(0, 1, 0.35f));
            secondCamera.orthographicSize = 4.55f;
            secondCamera.rect = new Rect(0.5f, 0, 0.5f, 1);
            if (shown == 1 || shown == 3)
            {
                sceneCamera.rect = new Rect(0, 0, 0.5f, 1);
                sceneCamera.orthographicSize = secondCamera.orthographicSize = 5.4f;
            }
            else sceneCamera.orthographicSize = 4.55f;
            if (shown == 2)
            {
                secondCamera.transform.position = new Vector3(30, 1.2f, -6);
                secondCamera.transform.rotation = Quaternion.identity;
                secondCamera.orthographicSize = 1.7f;
                secondCamera.rect = new Rect(0.66f, 0.12f, 0.3f, 0.6f);
                secondCamera.cullingMask = 1 << 3;
                secondCamera.clearFlags = CameraClearFlags.Depth;
                second.FinalBlend = new CameraSettings.FinalBlendMode {
                    Source = BlendMode.One, Destination = BlendMode.OneMinusSrcAlpha
                };
            }
            if (shown == 3)
            {
                first.RenderingLayerMask = 1u;
                second.RenderingLayerMask = 2u;
                first.MaskLights = second.MaskLights = true;
                secondCamera.transform.SetPositionAndRotation(sceneCamera.transform.position, sceneCamera.transform.rotation);
            }
        }

        void BuildCameras()
        {
            sceneCamera.cullingMask = ~(1 << 3);
            sceneCamera.gameObject.AddComponent<CustomRenderPipelineCamera>();
            secondCamera = Instantiate(sceneCamera.gameObject, stage).GetComponent<Camera>();
            secondCamera.name = "Second view";
            secondCamera.depth = 1;
            alternatePost = Instantiate(post);
            var adjustments = alternatePost.ColorAdjustments;
            adjustments.PostExposure = 0.6f;
            alternatePost.ColorAdjustments = adjustments;
            var second = secondCamera.GetComponent<CustomRenderPipelineCamera>().Settings;
            second.OverridePostFX = true;
            second.PostFX = alternatePost;
            monitorCamera = Instantiate(sceneCamera.gameObject, stage).GetComponent<Camera>();
            monitorCamera.name = "Monitor camera";
            monitorCamera.depth = -1;
            monitorCamera.transform.position = new Vector3(-8, 6, -10);
            monitorCamera.transform.LookAt(new Vector3(0, 1, 0.35f));
            monitorCamera.cullingMask = ~((1 << 2) | (1 << 3));
            monitorTexture = new RenderTexture(384, 240, 0, RenderTextureFormat.ARGB32);
            monitorTexture.Create();
            monitorCamera.targetTexture = monitorTexture;
            var monitorSettings = monitorCamera.GetComponent<CustomRenderPipelineCamera>().Settings;
            monitorSettings.OverridePostFX = true;
            monitorSettings.PostFX = alternatePost;
            var screenMaterial = new Material(Shader.Find("Custom SRP/14 Unlit"));
            materials.Add(screenMaterial);
            screenMaterial.SetTexture("_BaseMap", monitorTexture);
            var screenRenderer = Shape("Live monitor", PrimitiveType.Quad, Vector3.zero, new Vector3(3.4f, 2.125f, 1), screenMaterial);
            screenRenderer.shadowCastingMode = ShadowCastingMode.Off;
            monitorScreen = screenRenderer.gameObject;
            monitorScreen.layer = 2;
            monitorScreen.transform.position = sceneCamera.transform.TransformPoint(new Vector3(3.2f, 1.9f, 6));
            monitorScreen.transform.rotation = sceneCamera.transform.rotation;
            var portraitMaterial = Material("Portrait teal", new Color(0.08f, 0.65f, 0.65f), 0.5f);
            var body = Shape("Portrait body", PrimitiveType.Capsule, new Vector3(30, 0.65f, 0), new Vector3(0.8f, 0.7f, 0.8f), portraitMaterial);
            body.gameObject.layer = 3;
            portrait = body.gameObject;
        }

        void BuildStage()
        {
            stage = new GameObject("Camera lab").transform;
            stage.SetParent(transform, false);
            sceneCamera = Child("Camera").AddComponent<Camera>();
            sceneCamera.transform.position = new Vector3(8f, 6.3f, -12f);
            sceneCamera.transform.LookAt(new Vector3(0f, 1f, 0.35f));
            sceneCamera.orthographic = true;
            sceneCamera.orthographicSize = 4.55f;
            sceneCamera.farClipPlane = 40f;
            sceneCamera.clearFlags = CameraClearFlags.Color;
            sceneCamera.backgroundColor = new Color(0.16f, 0.19f, 0.25f);
            sceneCamera.allowMSAA = false;

            var slate = Material("Slate", new Color(0.21f, 0.26f, 0.34f), 0.38f);
            var plaster = Material("Plaster", new Color(0.56f, 0.59f, 0.63f), 0.18f);
            var porcelain = Material("Porcelain", new Color(0.81f, 0.79f, 0.7f), 0.56f);
            var teal = Material("Teal glaze", new Color(0.08f, 0.56f, 0.55f), 0.66f);
            var ochre = Material("Ochre glaze", new Color(0.9f, 0.48f, 0.12f), 0.46f);
            var rose = Material("Rose glaze", new Color(0.73f, 0.18f, 0.33f), 0.58f);

            Shape("Floor", PrimitiveType.Cube, new(0, -0.23f, 0.6f), new(10, 0.42f, 7.7f), slate);
            Shape("Back wall", PrimitiveType.Cube, new(0, 1.65f, 3.65f), new(10, 3.35f, 0.26f), plaster);
            Shape("Side wall", PrimitiveType.Cube, new(-4.85f, 1.65f, 0.63f), new(0.26f, 3.35f, 6f), slate);
            Shape("Bench", PrimitiveType.Cube, new(0, 0.27f, 1.68f), new(7.4f, 0.56f, 1.65f), slate);

            var colors = new[] { teal, porcelain, rose, ochre };
            for (int i = 0; i < colors.Length; i++)
            {
                float x = -2.7f + 1.8f * i;
                Shape("Base " + i, PrimitiveType.Cylinder, new(x, 0.66f, 1.68f), new(1.1f, 0.12f, 1.1f), plaster);
                Shape("Glaze " + i, PrimitiveType.Sphere, new(x, 1.28f, 1.68f), new(1.02f, 1.12f, 1.02f), colors[i]);
            }

            Shape("Low pedestal", PrimitiveType.Cylinder, new(-1.5f, 0.25f, -1.43f), new(2.25f, 0.26f, 2.25f), plaster);
            Shape("Tall pedestal", PrimitiveType.Cylinder, new(1.45f, 0.42f, -0.9f), new(1.85f, 0.42f, 1.85f), plaster);
            Shape("Tall porcelain", PrimitiveType.Capsule, new(1.45f, 1.54f, -0.9f), new(0.84f, 0.73f, 0.84f), porcelain);
            Shape("Low porcelain", PrimitiveType.Sphere, new(-1.65f, 1.08f, -1.45f), new(1.14f, 1.24f, 1.14f), porcelain);
            Shape("Small teal", PrimitiveType.Sphere, new(-0.95f, 0.69f, -1.95f), Vector3.one * 0.6f, teal);

            Light key = Child("Window light").AddComponent<Light>();
            key.type = LightType.Directional;
            key.renderingLayerMask = 3;
            key.transform.rotation = Quaternion.Euler(43f, -32f, 0f);
            key.intensity = 1.25f;
            key.shadows = LightShadows.Soft;
            key.shadowNormalBias = 1f;
            Point("Fill", new(4f, 3.7f, -3f), new Color(0.81f, 0.89f, 1f), 4.5f, 12f);

            Point("Soft reflected light", new(-3.2f, 2.3f, 2.5f), new Color(1f, 0.91f, 0.82f), 2f, 7f);
            BuildCameras();
        }

        GameObject Child(string name)
        {
            var child = new GameObject(name);
            child.transform.SetParent(stage, false);
            return child;
        }

        void Point(string name, Vector3 position, Color color, float intensity, float range)
        {
            var light = Child(name).AddComponent<Light>();
            light.transform.localPosition = position;
            light.type = LightType.Point;
            light.renderingLayerMask = 3;
            light.color = color;
            light.intensity = intensity;
            light.range = range;
        }

        Material Material(string name, Color color, float smoothness, Color? emission = null)
        {
            var material = new Material(Shader.Find("Custom SRP/14 Lit")) { name = name };
            materials.Add(material);
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", smoothness);
            if (emission.HasValue) material.SetColor("_EmissionColor", emission.Value);
            return material;
        }

        MeshRenderer Shape(string name, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.name = name;
            shape.transform.SetParent(stage, false);
            shape.transform.localPosition = position;
            shape.transform.localScale = scale;
            var renderer = shape.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material;
            renderer.lightProbeUsage = LightProbeUsage.Off;
            renderer.reflectionProbeUsage = ReflectionProbeUsage.Off;
            renderer.renderingLayerMask = name.Contains("Teal") || name.Contains("teal") || name.EndsWith("0") || name.EndsWith("2") ? 1u :
                name.Contains("porcelain") || name.Contains("Porcelain") || name.EndsWith("1") || name.EndsWith("3") ? 2u : 3u;
            return renderer;
        }
    }
}
