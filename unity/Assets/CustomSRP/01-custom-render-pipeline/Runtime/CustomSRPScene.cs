using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.CustomRenderPipeline
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 2)] public int Presentation;
        public Camera Camera { get; private set; }
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        readonly List<Material> materials = new();
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, switched, ownsPipeline;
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
            switched = true;
            var cameraObject = new GameObject("Custom SRP Camera");
            cameraObject.transform.SetParent(transform, false);
            Camera = cameraObject.AddComponent<Camera>();
            Camera.transform.position = new Vector3(0, 8, -11);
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
            for (int row = 0; row < 3; row++)
                for (int column = 0; column < 4; column++)
                {
                    var color = Color.HSVToRGB((column + row * 4) / 12f, 0.65f, 0.85f);
                    var item = MakeObject(PrimitiveType.Cube, new Vector3((column - 1.5f) * 1.6f, 0.2f, (row - 1) * 1.7f),
                        new Vector3(1.1f, 1.1f + row * 0.35f, 1.1f), color);
                    if (column == 3) item.layer = 8;
                }
            MakeObject(PrimitiveType.Cube, new Vector3(0, -0.65f, 0), new Vector3(8.5f, 0.12f, 7), new Color(0.16f, 0.23f, 0.29f));
            if (mode == 0)
            {
                var pane = MakeObject(PrimitiveType.Quad, new Vector3(1.6f, 0.8f, -3), new Vector3(2.5f, 2.5f, 1), new Color(0.1f, 0.65f, 1, 0.45f));
                Material material = pane.GetComponent<Renderer>().sharedMaterial;
                material.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
                material.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
                material.SetFloat("_ZWrite", 0);
                material.renderQueue = (int)RenderQueue.Transparent;
            }
            if (mode == 1)
            {
                Camera.cullingMask &= ~(1 << 8);
                Camera.orthographicSize = 4.2f;
                Camera.transform.position = new Vector3(0, 8, -11);
                Camera.transform.LookAt(new Vector3(0, 0.8f, 0));
            }
            else { Camera.orthographicSize = 4.2f; Camera.cullingMask = -1; }
            if (mode == 2)
            {
                var second = new GameObject("Second camera");
                second.transform.SetParent(content.transform, false);
                var view = second.AddComponent<Camera>();
                view.CopyFrom(Camera);
                Camera.rect = new Rect(0, 0, 0.5f, 1);
                view.rect = new Rect(0.5f, 0, 0.5f, 1);
                view.depth = Camera.depth + 1;
                view.transform.position = new Vector3(7, 7, -3);
                view.transform.LookAt(Vector3.zero);
            }
            else Camera.rect = new Rect(0, 0, 1, 1);
        }

        GameObject MakeObject(PrimitiveType type, Vector3 position, Vector3 scale, Color color)
        {
            var item = GameObject.CreatePrimitive(type);
            item.transform.SetParent(content.transform, false);
            item.transform.position = position;
            item.transform.localScale = scale;
            var material = new Material(Shader.Find("Custom SRP/01 Unlit"));
            material.SetColor("_BaseColor", color);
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
