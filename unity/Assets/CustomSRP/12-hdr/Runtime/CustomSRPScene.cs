using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Hdr
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public CustomRenderPipelineAsset SourcePipeline;

        readonly List<Material> materials = new();
        CustomRenderPipelineAsset pipeline;
        PostFXSettings post;
        Camera sceneCamera;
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
            if (post != null) Destroy(post);
            if (pipeline != null) Destroy(pipeline);
            post = null;
            pipeline = null;
            stage = null;
        }

        void ApplyPresentation()
        {
            shown = Presentation;
            sceneCamera.allowHDR = shown != 1;
            post.ToneMapping = PostFXSettings.ToneMappingMode.Neutral;
            var bloom = post.Bloom;
            bloom.Mode = shown == 3 ? PostFXSettings.BloomMode.Additive : PostFXSettings.BloomMode.Scattering;
            bloom.FadeFireflies = shown != 2;
            bloom.MaxIterations = 5;
            bloom.Intensity = 0.72f;
            bloom.Scatter = 0.7f;
            bloom.Threshold = 1f;
            bloom.ThresholdKnee = 0f;
            post.Bloom = bloom;
        }

        void BuildStage()
        {
            stage = new GameObject("Color lab").transform;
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
            key.transform.rotation = Quaternion.Euler(43f, -32f, 0f);
            key.intensity = 1.25f;
            key.shadows = LightShadows.Soft;
            key.shadowNormalBias = 1f;
            Point("Fill", new(4f, 3.7f, -3f), new Color(0.81f, 0.89f, 1f), 4.5f, 12f);

            var amber = Material("Amber emitter", Color.black, 0f, new Color(7f, 1.35f, 0.12f));
            var aqua = Material("Aqua emitter", Color.black, 0f, new Color(0.08f, 2.7f, 7f));
            var hot = Material("Small high intensity emitter", Color.black, 0f, new Color(55f, 55f, 55f));
            Shape("Amber strip", PrimitiveType.Cube, new(-2.8f, 2.48f, 3.48f), new(2.45f, 0.13f, 0.09f), amber);
            Shape("Aqua strip", PrimitiveType.Cube, new(2.45f, 2.48f, 3.48f), new(2.45f, 0.13f, 0.09f), aqua);
            Point("Amber wash", new(-2.8f, 2.48f, 3.18f), new Color(1f, 0.38f, 0.12f), 1.6f, 3.2f);
            Point("Aqua wash", new(2.45f, 2.48f, 3.18f), new Color(0.16f, 0.64f, 1f), 1.65f, 3.2f);
            for (int i = 0; i < 7; i++)
                Shape("Small emitter " + i, PrimitiveType.Sphere,
                    new(-0.82f + i * 0.24f, 2.89f, 3.47f), Vector3.one * 0.027f, hot);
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
            light.color = color;
            light.intensity = intensity;
            light.range = range;
        }

        Material Material(string name, Color color, float smoothness, Color? emission = null)
        {
            var material = new Material(Shader.Find("Custom SRP/12 Lit")) { name = name };
            materials.Add(material);
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", smoothness);
            if (emission.HasValue) material.SetColor("_EmissionColor", emission.Value);
            return material;
        }

        void Shape(string name, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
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
        }
    }
}
