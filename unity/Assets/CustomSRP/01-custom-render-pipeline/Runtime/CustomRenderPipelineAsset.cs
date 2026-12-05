using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.CustomRenderPipeline
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/01 Custom Render Pipeline")]
    public sealed class CustomRenderPipelineAsset : RenderPipelineAsset<CustomRenderPipeline>
    {
        public override string renderPipelineShaderTag => "CustomSRP";
        public Shader PresentShader;
        public Shader SurfaceShader;
        protected override RenderPipeline CreatePipeline() => new CustomRenderPipeline(this);
    }
}
