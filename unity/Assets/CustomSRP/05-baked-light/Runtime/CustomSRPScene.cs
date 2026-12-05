using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.BakedLight
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 2)] public int Presentation;
        public bool UseBakedScene;
        public Camera SceneCamera;
        public Light RealtimeSun;
        public GameObject ProbeMarkers;
        public Camera Camera => SceneCamera;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, switched, ownsPipeline;
        readonly List<Material> markerMaterials = new();

        void OnEnable()
        {
            if (!Application.isPlaying) return;
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            Pipeline = GraphicsSettings.currentRenderPipeline as CustomRenderPipelineAsset;
            ownsPipeline = Pipeline == null;
            if (ownsPipeline)
            {
                Pipeline = ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
                GraphicsSettings.defaultRenderPipeline = Pipeline;
                QualitySettings.renderPipeline = Pipeline;
            }
            switched = true;
            if (!UseBakedScene)
            {
                var cameraObject = new GameObject("Custom SRP Camera");
                cameraObject.transform.SetParent(transform, false);
                SceneCamera = cameraObject.AddComponent<Camera>();
                SceneCamera.transform.position = new Vector3(7, 7, -11);
                SceneCamera.transform.LookAt(new Vector3(0, 1, 0));
                SceneCamera.orthographic = true;
                SceneCamera.orthographicSize = 4.8f;
            }
            SceneCamera.clearFlags = CameraClearFlags.SolidColor;
            SceneCamera.backgroundColor = new Color(0.045f, 0.065f, 0.1f);
            SetPresentation(Presentation);
        }

        public void SetPresentation(int mode)
        {
            Presentation = mode;
            if (RealtimeSun != null) RealtimeSun.enabled = mode != 1;
            if (ProbeMarkers != null) ProbeMarkers.SetActive(mode == 2);
            if (mode == 2 && ProbeMarkers != null && markerMaterials.Count == 0)
            {
                foreach (Renderer marker in ProbeMarkers.GetComponentsInChildren<Renderer>(true))
                {
                    if (marker.name != "Probe position") continue;
                    LightProbes.GetInterpolatedProbe(marker.transform.position, null, out var probe);
                    var colors = new Color[1];
                    probe.Evaluate(new[] { Vector3.up }, colors);
                    var material = new Material(Shader.Find("Custom SRP/05 Unlit"));
                    material.SetColor("_BaseColor", colors[0]);
                    marker.sharedMaterial = material;
                    markerMaterials.Add(material);
                }
            }
        }

        void OnDisable()
        {
            if (!switched) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            foreach (Material material in markerMaterials) Destroy(material);
            markerMaterials.Clear();
            if (ownsPipeline && Pipeline != null) Destroy(Pipeline);
            Pipeline = null;
            switched = false;
        }
    }
}
