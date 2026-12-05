using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.DirectionalLights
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
            var sun = new GameObject("White directional light");
            sun.transform.SetParent(content.transform, false);
            sun.transform.rotation = Quaternion.Euler(35, -25, 0);
            var light = sun.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1;
            light.color = Color.white;
            for (int row = 0; row < 3; row++)
                for (int column = 0; column < 4; column++)
                {
                    var item = MakeObject(PrimitiveType.Sphere, new Vector3((column - 1.5f) * 1.7f, 0, (row - 1) * 2), Vector3.one * 1.3f,
                        Color.HSVToRGB(column / 4f, 0.6f, 0.8f));
                    Material material = item.GetComponent<Renderer>().sharedMaterial;
                    material.SetFloat("_Metallic", row * 0.5f);
                    material.SetFloat("_Smoothness", mode == 1 ? column / 4f : 0.4f);
                }
            MakeObject(PrimitiveType.Cube, new Vector3(0, -0.8f, 0), new Vector3(9, 0.15f, 7.5f), new Color(0.24f, 0.29f, 0.34f));
            if (mode == 1) sun.transform.rotation = Quaternion.Euler(60, 0, 0);
            if (mode == 2)
            {
                light.color = new Color(1, 0.2f, 0.05f);
                var second = new GameObject("Blue directional light");
                second.transform.SetParent(content.transform, false);
                second.transform.rotation = Quaternion.Euler(25, 70, 0);
                var blue = second.AddComponent<Light>();
                blue.type = LightType.Directional;
                blue.color = new Color(0.1f, 0.35f, 1);
                blue.intensity = 1;
            }
        }

        GameObject MakeObject(PrimitiveType type, Vector3 position, Vector3 scale, Color color)
        {
            var item = GameObject.CreatePrimitive(type);
            item.transform.SetParent(content.transform, false);
            item.transform.position = position;
            item.transform.localScale = scale;
            var material = new Material(Shader.Find("Custom SRP/03 Lit"));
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
