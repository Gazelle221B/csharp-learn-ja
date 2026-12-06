using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.ShadowMasks
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 2)] public int Presentation;
        public Camera SceneCamera;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher;
        ShadowmaskMode previousShadowmask;

        void OnEnable()
        {
            if (!Application.isPlaying || SceneCamera == null) return;
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            previousShadowmask = QualitySettings.shadowmaskMode;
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
            if (Pipeline == null) return;
            QualitySettings.shadowmaskMode = ShadowmaskMode.DistanceShadowmask;
            Pipeline.Shadows.MaxDistance = mode == 1 ? 5f : 50f;
            Pipeline.DebugShadowMask = mode == 2;
        }

        void OnDisable()
        {
            if (Pipeline == null) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            QualitySettings.shadowmaskMode = previousShadowmask;
            Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
