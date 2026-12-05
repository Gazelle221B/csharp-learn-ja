using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.LodAndReflections
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 2)] public int Presentation;
        public Camera SceneCamera;
        public Light SceneLight;
        public LODGroup[] LodGroups;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher, previousLightEnabled;

        void OnEnable()
        {
            if (!Application.isPlaying || SceneCamera == null) return;
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            previousLightEnabled = SceneLight != null && SceneLight.enabled;
            var source = GraphicsSettings.currentRenderPipeline as CustomRenderPipelineAsset;
            Pipeline = source != null ? Instantiate(source) : ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
            GraphicsSettings.defaultRenderPipeline = Pipeline;
            QualitySettings.renderPipeline = Pipeline;
            SceneCamera.clearFlags = CameraClearFlags.SolidColor;
            SceneCamera.backgroundColor = new Color(0.045f, 0.065f, 0.1f);
            SetPresentation(Presentation);
        }

        public void SetPresentation(int mode)
        {
            Presentation = mode;
            if (SceneLight != null) SceneLight.enabled = mode != 2 && previousLightEnabled;
            if (LodGroups != null)
                for (int i = 0; i < LodGroups.Length; i++)
                    if (LodGroups[i] != null) LodGroups[i].ForceLOD(mode == 1 ? i : -1);
            if (SceneCamera != null)
            {
                switch (mode)
                {
                    case 1:
                        SceneCamera.orthographicSize = 3.5f;
                        SceneCamera.transform.position = new Vector3(12, 3.4f, 0.4f);
                        SceneCamera.transform.LookAt(new Vector3(3.7f, 0.75f, 0.4f));
                        break;
                    case 2:
                        SceneCamera.orthographicSize = 3.35f;
                        SceneCamera.transform.position = new Vector3(1.8f, 3.2f, -8);
                        SceneCamera.transform.LookAt(new Vector3(-0.2f, 0.75f, -2.8f));
                        break;
                    default:
                        SceneCamera.orthographicSize = 5.7f;
                        SceneCamera.transform.position = new Vector3(8, 7, -11);
                        SceneCamera.transform.LookAt(new Vector3(0, 1, 0));
                        break;
                }
            }
        }

        void OnDisable()
        {
            if (Pipeline == null) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            if (SceneLight != null) SceneLight.enabled = previousLightEnabled;
            Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
