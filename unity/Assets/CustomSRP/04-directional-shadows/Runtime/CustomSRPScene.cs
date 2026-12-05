using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.DirectionalShadows
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 2)] public int Presentation;
        public Camera Camera { get; private set; }
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        readonly List<Material> materials = new();
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, switched, ownsPipeline;
        bool previousAssetBatcher, previousAssetInstancing;
        GameObject content;
        ShadowSettings previousShadows;

        void OnEnable()
        {
            if (!Application.isPlaying) return;
            Pipeline = GraphicsSettings.currentRenderPipeline as CustomRenderPipelineAsset;
            ownsPipeline = Pipeline == null;
            if (ownsPipeline)
            {
                previousDefault = GraphicsSettings.defaultRenderPipeline;
                previousQuality = QualitySettings.renderPipeline;
                previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
                Pipeline = ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
                GraphicsSettings.defaultRenderPipeline = Pipeline;
                QualitySettings.renderPipeline = Pipeline;
            }
            else
            {
                previousAssetBatcher = Pipeline.UseSRPBatcher;
                previousAssetInstancing = Pipeline.UseGPUInstancing;
            }
            previousShadows = Pipeline.Shadows;
            switched = true;
            var cameraObject = new GameObject("Custom SRP Camera");
            cameraObject.transform.SetParent(transform, false);
            Camera = cameraObject.AddComponent<Camera>();
            Camera.transform.position = new Vector3(5, 9, -12);
            Camera.transform.LookAt(new Vector3(0, 0.8f, 0));
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = new Color(0.06f, 0.09f, 0.15f);
            Camera.orthographic = true;
            Camera.orthographicSize = 4.2f;
            Camera.nearClipPlane = 0.1f;
            Camera.farClipPlane = 40;
            SetPresentation(Presentation);
        }

        public void SetPresentation(int mode)
        {
            Presentation = mode;
            if (!switched) return;
            if (content != null) { content.SetActive(false); Destroy(content); }
            foreach (Material material in materials) Destroy(material);
            materials.Clear();
            content = new GameObject("Presentation " + mode);
            content.transform.SetParent(transform, false);
            Pipeline.UseSRPBatcher = mode != 2;
            Pipeline.UseGPUInstancing = mode == 2;
            Build(mode);
        }

        [ContextMenu("Show presentation 0")]
        void ShowFirst() => SetPresentation(0);
        [ContextMenu("Show presentation 1")]
        void ShowSecond() => SetPresentation(1);
        [ContextMenu("Show presentation 2")]
        void ShowThird() => SetPresentation(2);

        void Build(int mode)
        {
            Pipeline.Shadows = mode == 0 ? previousShadows : new ShadowSettings {
                MaxDistance = previousShadows.MaxDistance,
                DistanceFade = previousShadows.DistanceFade,
                AtlasSize = previousShadows.AtlasSize,
                CascadeCount = previousShadows.CascadeCount,
                CascadeRatios = previousShadows.CascadeRatios,
                CascadeFade = previousShadows.CascadeFade,
                Filter = previousShadows.Filter,
                Blend = previousShadows.Blend
            };
            if (ownsPipeline && mode == 0) Pipeline.Shadows.Filter = ShadowSettings.FilterMode.PCF2;
            if (mode == 1) Pipeline.Shadows.Filter = ShadowSettings.FilterMode.PCF7;
            if (mode == 2)
            {
                Pipeline.Shadows.MaxDistance = 25;
                Camera.transform.position = new Vector3(10, 12, -18);
                Camera.transform.LookAt(new Vector3(0, 0, 5));
                Camera.orthographicSize = 7;
            }
            else
            {
                Camera.transform.position = new Vector3(6, 9, -12);
                Camera.transform.LookAt(new Vector3(0, 0, 1));
                Camera.orthographicSize = 5;
            }
            var sun = new GameObject("Shadow casting directional light");
            sun.transform.SetParent(content.transform, false);
            sun.transform.rotation = Quaternion.Euler(45, -35, 0);
            var light = sun.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1;
            light.color = Color.white;
            light.shadows = LightShadows.Soft;
            light.shadowStrength = 0.85f;
            light.shadowBias = 1f;
            light.shadowNormalBias = 0.6f;
            light.shadowNearPlane = 0.1f;
            MakeObject(PrimitiveType.Cube, new Vector3(0, -0.25f, 3),
                new Vector3(14, 0.5f, 20), new Color(0.65f, 0.7f, 0.75f));
            int rows = mode == 2 ? 5 : 3;
            for (int row = 0; row < rows; row++)
                for (int column = 0; column < 3; column++)
                {
                    float height = 0.9f + column * 0.55f;
                    var item = MakeObject(column == 1 ? PrimitiveType.Sphere : PrimitiveType.Cube,
                        new Vector3((column - 1) * 3.2f, height / 2, row * 3.2f - 2),
                        new Vector3(1.2f, height, 1.2f), Color.HSVToRGB((column + row * 0.25f) / 4, 0.65f, 0.85f));
                    item.name = "Caster " + row + " " + column;
                }
        }
        GameObject MakeObject(PrimitiveType type, Vector3 position, Vector3 scale, Color color)
        {
            var item = GameObject.CreatePrimitive(type);
            item.transform.SetParent(content.transform, false);
            item.transform.position = position;
            item.transform.localScale = scale;
            var material = new Material(Shader.Find("Custom SRP/04 Lit"));
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.15f);
            material.enableInstancing = true;
            materials.Add(material);
            item.GetComponent<Renderer>().sharedMaterial = material;
            return item;
        }

        void OnDisable()
        {
            if (!switched) return;
            if (ownsPipeline)
            {
                GraphicsSettings.defaultRenderPipeline = previousDefault;
                QualitySettings.renderPipeline = previousQuality;
                GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            }
            else if (Pipeline != null)
            {
                Pipeline.Shadows = previousShadows;
                Pipeline.UseSRPBatcher = previousAssetBatcher;
                Pipeline.UseGPUInstancing = previousAssetInstancing;
            }
            switched = false;
            foreach (Material material in materials) if (material != null) Destroy(material);
            materials.Clear();
            if (Camera != null) Destroy(Camera.gameObject);
            if (content != null) Destroy(content);
            if (ownsPipeline && Pipeline != null) Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
