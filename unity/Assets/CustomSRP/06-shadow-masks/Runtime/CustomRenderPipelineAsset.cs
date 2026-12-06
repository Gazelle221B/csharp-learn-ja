using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.ShadowMasks
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/06 Custom Render Pipeline")]
    public sealed class CustomRenderPipelineAsset : RenderPipelineAsset<CustomRenderPipeline>
    {
        public override string renderPipelineShaderTag => "CustomSRP";
        public Shader PresentShader;
        public Shader SurfaceShader;
        public bool DebugShadowMask;
        public bool UseSRPBatcher = true;
        public bool UseGPUInstancing = true;
        public ShadowSettings Shadows = new();
        protected override RenderPipeline CreatePipeline() => new CustomRenderPipeline(this);
    }
}
