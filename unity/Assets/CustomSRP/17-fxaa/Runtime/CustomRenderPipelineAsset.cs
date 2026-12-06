using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Fxaa
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/17 Custom Render Pipeline")]
    public sealed class CustomRenderPipelineAsset : RenderPipelineAsset<CustomRenderPipeline>
    {
        public override string renderPipelineShaderTag => "CustomSRP";
        public Shader PresentShader;
        public Shader SurfaceShader;
        public bool AllowHDR = true;
        [Range(CameraBufferSettings.MinScale, CameraBufferSettings.MaxScale)]
        public float RenderScale = 1f;
        public CameraBufferSettings.BicubicRescalingMode BicubicRescaling;
        public FXAASettings FXAA = FXAASettings.Default;
        public bool UseSRPBatcher = true;
        public bool UseGPUInstancing = true;
        public bool UseLightsPerObject = true;
        public bool CopyColor = true;
        public bool CopyDepth = true;
        public bool CopyColorReflection;
        public bool CopyDepthReflection;
        public ShadowSettings Shadows = new();
        public PostFXSettings PostFX;
        protected override RenderPipeline CreatePipeline() => new CustomRenderPipeline(this);
    }
}
