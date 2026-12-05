using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.DrawCalls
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
            switched = true;
            var cameraObject = new GameObject("Custom SRP Camera");
            cameraObject.transform.SetParent(transform, false);
            Camera = cameraObject.AddComponent<Camera>();
            Camera.transform.position = new Vector3(7, 10, -12);
            Camera.transform.LookAt(new Vector3(0, 0.8f, 0));
            Camera.clearFlags = CameraClearFlags.SolidColor;
            Camera.backgroundColor = new Color(0.06f, 0.09f, 0.15f);
            Camera.orthographic = true;
            Camera.orthographicSize = 4.8f;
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
            Material shared = new Material(Shader.Find("Custom SRP/02 Unlit"));
            shared.enableInstancing = true;
            materials.Add(shared);
            for (int row = 0; row < 4; row++)
                for (int column = 0; column < 4; column++)
                {
                    Color color = Color.HSVToRGB((column + row * 4) / 16f, 0.65f, 0.9f);
                    var item = MakeObject(PrimitiveType.Sphere, new Vector3((column - 1.5f) * 1.7f, 0, (row - 1.5f) * 1.7f), Vector3.one * 1.2f, color);
                    if (mode != 1)
                    {
                        item.GetComponent<Renderer>().sharedMaterial = shared;
                        var properties = new MaterialPropertyBlock();
                        properties.SetColor("_BaseColor", color);
                        item.GetComponent<Renderer>().SetPropertyBlock(properties);
                    }
                }
        }

        GameObject MakeObject(PrimitiveType type, Vector3 position, Vector3 scale, Color color)
        {
            var item = GameObject.CreatePrimitive(type);
            item.transform.SetParent(content.transform, false);
            item.transform.position = position;
            item.transform.localScale = scale;
            var material = new Material(Shader.Find("Custom SRP/02 Unlit"));
            material.SetColor("_BaseColor", color);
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
