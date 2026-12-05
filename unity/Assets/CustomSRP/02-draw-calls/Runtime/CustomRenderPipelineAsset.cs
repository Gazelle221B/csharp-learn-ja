using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.DrawCalls
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/02 Custom Render Pipeline")]
    public sealed class CustomRenderPipelineAsset : RenderPipelineAsset<CustomRenderPipeline>
    {
        public override string renderPipelineShaderTag => "CustomSRP";
        public Shader PresentShader;
        public Shader SurfaceShader;
        public bool UseSRPBatcher = true;
        public bool UseGPUInstancing = true;
        protected override RenderPipeline CreatePipeline() => new CustomRenderPipeline(this);
    }
}
