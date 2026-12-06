using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.ColorGrading
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/13 Custom Render Pipeline")]
    public sealed class CustomRenderPipelineAsset : RenderPipelineAsset<CustomRenderPipeline>
    {
        public override string renderPipelineShaderTag => "CustomSRP";
        public Shader PresentShader;
        public Shader SurfaceShader;
        public bool AllowHDR = true;
        public bool UseSRPBatcher = true;
        public bool UseGPUInstancing = true;
        public bool UseLightsPerObject = true;
        public ShadowSettings Shadows = new();
        public PostFXSettings PostFX;
        protected override RenderPipeline CreatePipeline() => new CustomRenderPipeline(this);
    }
}
