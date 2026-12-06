using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Particles
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public CustomRenderPipelineAsset SourcePipeline;

        readonly List<Material> materials = new();
        readonly List<Texture2D> textures = new();
        Transform particles;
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
            foreach (var texture in textures) Destroy(texture);
            textures.Clear();
            if (post != null) Destroy(post);
            if (pipeline != null) Destroy(pipeline);
            post = null;
            pipeline = null;
            stage = null;
        }

        void ApplyPresentation()
        {
            shown = Presentation;
            if (particles != null) Destroy(particles.gameObject);
            particles = Child("Particle comparisons").transform;
            ParticleScene.Build(particles, shown, materials, textures);
        }

        void BuildStage()
        {
            stage = new GameObject("Particle laboratory").transform;
            stage.SetParent(transform, false);
            sceneCamera = Child("Camera").AddComponent<Camera>();
            sceneCamera.transform.position = new Vector3(0f, 3.2f, -11f);
            sceneCamera.transform.LookAt(new Vector3(0f, 1.6f, 0.5f));
            sceneCamera.orthographic = true;
            sceneCamera.orthographicSize = 3.6f;
            sceneCamera.farClipPlane = 40f;
            sceneCamera.clearFlags = CameraClearFlags.Color;
            sceneCamera.backgroundColor = new Color(0.05f, 0.075f, 0.12f);
            sceneCamera.allowMSAA = false;
            sceneCamera.allowHDR = true;
            post.ToneMapping = PostFXSettings.ToneMappingMode.Neutral;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            var dark = Material("Slate floor", new Color(0.14f, 0.21f, 0.28f), 0.25f);
            var pale = Material("Pale wall", new Color(0.6f, 0.67f, 0.73f), 0.2f);
            var teal = Material("Teal stripe", new Color(0.025f, 0.36f, 0.4f), 0.3f);
            var gold = Material("Gold stripe", new Color(0.95f, 0.52f, 0.12f), 0.3f);
            Shape("Floor", PrimitiveType.Cube, new(0,-0.2f,1), new(11,0.4f,8), dark);
            Shape("Back wall", PrimitiveType.Cube, new(0,2,2), new(11,4,0.3f), pale);
            for (int i = 0; i < 14; i++)
                Shape("Background stripe " + i, PrimitiveType.Cube, new(-5.2f+i*0.8f,2,1.8f), new(0.3f,3.8f,0.1f), i%2 == 0 ? teal : gold);
            for (int i = 0; i < 2; i++)
            {
                float x = i == 0 ? -2.3f : 2.3f;
                Shape("Particle intersection block " + i, PrimitiveType.Cube, new(x,0.6f,0.7f), new(3.5f,1.2f,0.8f), dark);
            }
            Light key = Child("Window light").AddComponent<Light>();
            key.type = LightType.Directional;
            key.transform.rotation = Quaternion.Euler(40,-25,0);
            key.intensity = 1.4f;
            // 比較用の床や障害物に影の境界が重なると、粒の輪郭と見分けにくくなります。
            key.shadows = LightShadows.None;
            Point("Fill", new(0,4,-4), Color.white, 5f, 15f);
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
            var material = new Material(Shader.Find("Custom SRP/15 Lit")) { name = name };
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
