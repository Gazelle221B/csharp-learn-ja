using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Fxaa
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public CustomRenderPipelineAsset SourcePipeline;

        readonly List<Material> materials = new();
        readonly List<Mesh> meshes = new();
        CustomRenderPipelineAsset pipeline;
        PostFXSettings post;
        CameraSettings cameraSettings;
        Transform stage;
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, previousLinearIntensity, switched;
        int shown = -1;

        void OnEnable()
        {
            if (!Application.isPlaying) return;
            if (SourcePipeline == null || SourcePipeline.PostFX == null)
            {
                Debug.LogError("Assign this lesson's pipeline asset with its Post FX settings.", this);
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
            if (pipeline != null && shown != Presentation) ApplyPresentation();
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
            foreach (var mesh in meshes) Destroy(mesh);
            meshes.Clear();
            if (post != null) Destroy(post);
            if (pipeline != null) Destroy(pipeline);
            post = null;
            pipeline = null;
            stage = null;
        }

        void ApplyPresentation()
        {
            shown = Presentation;
            pipeline.RenderScale = shown == 3 ? 0.5f : 1f;
            cameraSettings.AllowFXAA = true;
            cameraSettings.KeepAlpha = true;
            pipeline.FXAA = new FXAASettings
            {
                Enabled = shown != 1,
                FixedThreshold = 0.0312f,
                RelativeThreshold = 0.063f,
                SubpixelBlending = shown == 2 ? 0f : 1f,
                Quality = shown == 3 ? FXAASettings.QualityPreset.High : FXAASettings.QualityPreset.Medium
            };
        }

        void BuildStage()
        {
            stage = new GameObject("Sampling laboratory").transform;
            stage.SetParent(transform, false);
            var camera = Child("Camera").AddComponent<Camera>();
            camera.transform.localPosition = new Vector3(0f, 0f, -12f);
            camera.orthographic = true;
            camera.orthographicSize = 3.4f;
            camera.farClipPlane = 40f;
            camera.clearFlags = CameraClearFlags.Color;
            camera.backgroundColor = new Color(0.025f, 0.04f, 0.065f);
            camera.allowMSAA = false;
            camera.allowHDR = true;
            cameraSettings = camera.gameObject.AddComponent<CustomRenderPipelineCamera>().Settings;
            post.ToneMapping = PostFXSettings.ToneMappingMode.None;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            var white = Material("White edge", Color.white);
            var gold = Material("Gold edge", new Color(1f, 0.52f, 0.08f));
            var teal = Material("Teal edge", new Color(0.03f, 0.65f, 0.58f));
            var slate = Material("Slate panel", new Color(0.065f, 0.1f, 0.15f));
            Shape("Sampling panel", PrimitiveType.Quad, new(0f, 0f, 1f), new(8f, 5.7f, 1f), slate);
            // 同じ位置に固定した細い輪郭を、解像度と画面処理だけ変えて比べます。
            for (int i = 0; i < 12; i++)
            {
                var line = Shape("Slanted white edge " + i, PrimitiveType.Quad,
                    new(-2.2f + i * 0.15f, 0.45f, -0.1f), new(0.026f, 3.7f, 1f), white);
                line.transform.localRotation = Quaternion.Euler(0f, 0f, -27f);
            }
            Ring("Outer gold ring", new(1.85f, 0.35f, -0.15f), 1.55f, 0.05f, gold);
            Ring("Inner white ring", new(1.85f, 0.35f, -0.2f), 1.13f, 0.025f, white);
            Ring("Inner teal ring", new(1.85f, 0.35f, -0.25f), 0.7f, 0.035f, teal);
            var diagonal = Shape("Ring diagonal", PrimitiveType.Quad,
                new(1.85f, 0.35f, -0.3f), new(0.045f, 3.8f, 1f), white);
            diagonal.transform.localRotation = Quaternion.Euler(0f, 0f, -38f);
            for (int i = 0; i < 30; i++)
                Shape("Thin lower bar " + i, PrimitiveType.Quad,
                    new(-3.5f + i * 0.24f, -2.2f, -0.3f), new(0.008f, 0.42f, 1f), white);
        }

        GameObject Child(string name)
        {
            var child = new GameObject(name);
            child.transform.SetParent(stage, false);
            return child;
        }

        Material Material(string name, Color color)
        {
            var material = new Material(Shader.Find("Custom SRP/17 Unlit")) { name = name };
            material.SetColor("_BaseColor", color);
            materials.Add(material);
            return material;
        }

        GameObject Shape(string name, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            var shape = GameObject.CreatePrimitive(type);
            shape.name = name;
            shape.transform.SetParent(stage, false);
            shape.transform.localPosition = position;
            shape.transform.localScale = scale;
            shape.GetComponent<MeshRenderer>().sharedMaterial = material;
            Destroy(shape.GetComponent<Collider>());
            return shape;
        }

        void Ring(string name, Vector3 center, float radius, float thickness, Material material)
        {
            const int segments = 128;
            var vertices = new Vector3[segments * 2];
            var triangles = new int[segments * 6];
            for (int i = 0; i < segments; i++)
            {
                float angle = i * 2f * Mathf.PI / segments;
                var direction = new Vector3(Mathf.Cos(angle), Mathf.Sin(angle), 0f);
                vertices[i * 2] = direction * radius;
                vertices[i * 2 + 1] = direction * (radius - thickness);
                int next = (i + 1) % segments * 2;
                int offset = i * 6;
                triangles[offset] = i * 2;
                triangles[offset + 1] = i * 2 + 1;
                triangles[offset + 2] = next;
                triangles[offset + 3] = next;
                triangles[offset + 4] = i * 2 + 1;
                triangles[offset + 5] = next + 1;
            }
            var mesh = new Mesh { name = name, vertices = vertices, triangles = triangles };
            mesh.RecalculateBounds();
            meshes.Add(mesh);
            var ring = Child(name);
            ring.transform.localPosition = center;
            ring.AddComponent<MeshFilter>().sharedMesh = mesh;
            ring.AddComponent<MeshRenderer>().sharedMaterial = material;
        }
    }
}
