using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.ComplexMaps
{
    public sealed class CustomSRPScene : MonoBehaviour
    {
        [Range(0, 3)] public int Presentation;
        public Camera SceneCamera;
        public Light SceneLight;
        public Material[] SurfaceMaterials;
        public CustomRenderPipelineAsset Pipeline { get; private set; }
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
            GraphicsSettings.defaultRenderPipeline = Pipeline;
            QualitySettings.renderPipeline = Pipeline;
            SetPresentation(Presentation);
        }

        public void SetPresentation(int mode)
        {
            Presentation = Mathf.Clamp(mode, 0, 3);
            if (SurfaceMaterials == null) return;
            foreach (Material material in SurfaceMaterials)
            {
                SetFeature(material, "_MaskMapToggle", "_MASK_MAP", mode != 2);
                SetFeature(material, "_NormalMapToggle", "_NORMAL_MAP", mode == 0 || mode == 2);
                SetFeature(material, "_DetailMapToggle", "_DETAIL_MAP", mode == 0 || mode == 3);
            }
        }

        static void SetFeature(Material material, string property, string keyword, bool enabled)
        {
            material.SetFloat(property, enabled ? 1 : 0);
            CoreUtils.SetKeyword(material, keyword, enabled);
        }

        void OnDisable()
        {
            if (Pipeline == null) return;
            GraphicsSettings.defaultRenderPipeline = previousDefault;
            QualitySettings.renderPipeline = previousQuality;
            GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
            Destroy(Pipeline);
            Pipeline = null;
        }
    }
}
