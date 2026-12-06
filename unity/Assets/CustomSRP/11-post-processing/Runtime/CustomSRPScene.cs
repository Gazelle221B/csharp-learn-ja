using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.PostProcessing
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public Camera SceneCamera;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
        public PostFXSettings PostFXSettings;
        PostFXSettings runtimePostFX;
        RenderPipelineAsset previousDefault, previousQuality;
        bool previousBatcher;

        void OnEnable()
        {
            if (!Application.isPlaying || SceneCamera == null) return;
            previousDefault = GraphicsSettings.defaultRenderPipeline;
            previousQuality = QualitySettings.renderPipeline;
            previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            var source = GraphicsSettings.currentRenderPipeline as CustomRenderPipelineAsset;
            Pipeline = source != null ? Instantiate(source) : ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
            runtimePostFX = PostFXSettings != null ? Instantiate(PostFXSettings) : ScriptableObject.CreateInstance<PostFXSettings>();
            Pipeline.PostFX = runtimePostFX;
            GraphicsSettings.defaultRenderPipeline = Pipeline;
            QualitySettings.renderPipeline = Pipeline;
            SetPresentation(Presentation);
        }

        public void SetPresentation(int mode)
        {
            Presentation = mode;
            if (runtimePostFX != null)
            {
                var bloom = runtimePostFX.Bloom;
                bloom.MaxIterations = mode == 3 ? 6 : 4;
                bloom.Intensity = mode == 1 ? 0f : mode == 3 ? 0.65f : 0.48f;
                bloom.Threshold = mode == 2 ? 0.92f : 0.78f;
                bloom.ThresholdKnee = 0.35f;
                runtimePostFX.Bloom = bloom;
            }
        }

        void OnDisable()
        {
            if (Pipeline == null) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            Destroy(runtimePostFX);
            runtimePostFX = null;
            Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
