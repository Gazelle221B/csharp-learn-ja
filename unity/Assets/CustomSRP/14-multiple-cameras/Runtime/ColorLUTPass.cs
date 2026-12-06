using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.MultipleCameras
{
    public static class ColorLUTPass
    {
        sealed class PassData
        {
            public TextureHandle LUT;
            public ComputeShader Shader;
            public int Kernel, Resolution;
            public Vector4[] Values;
        }

        static readonly string[] propertyNames = {
            "_ColorAdjustments", "_ColorFilter", "_WhiteBalance",
            "_SplitToningShadows", "_SplitToningHighlights",
            "_ChannelMixerRed", "_ChannelMixerGreen", "_ChannelMixerBlue",
            "_SMHShadows", "_SMHMidtones", "_SMHHighlights", "_SMHRange",
            "_ColorGradingLUTParameters"
        };

        public static TextureHandle Record(RenderGraph graph, PostFXSettings settings, bool useHDR,
            out Vector4 parameters)
        {
            int resolution = Mathf.Clamp(settings.ColorLUTResolution, 16, 64);
            bool logC = useHDR && settings.ToneMapping != PostFXSettings.ToneMappingMode.None;
            parameters = new Vector4(logC ? 1f : 0f, 1f / resolution, resolution, 1f / (resolution - 1));
            TextureHandle lut = graph.CreateTexture(new TextureDesc(resolution, resolution) {
                dimension = TextureDimension.Tex3D, slices = resolution,
                enableRandomWrite = true, format = GraphicsFormat.R16G16B16A16_SFloat,
                filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, name = "Color LUT"
            });
            using var builder = graph.AddComputePass<PassData>("Build 3D color LUT", out var pass);
            pass.LUT = lut;
            pass.Shader = settings.ColorLUTComputeShader;
            pass.Kernel = pass.Shader.FindKernel("Kernel" + settings.ToneMapping);
            pass.Resolution = resolution;
            var adjustments = settings.ColorAdjustments;
            var split = settings.SplitToning;
            var mixer = settings.ChannelMixer;
            var ranges = settings.ShadowsMidtonesHighlights;
            Color shadows = split.Shadows;
            shadows.a = split.Balance * 0.01f;
            pass.Values = new Vector4[] {
                new(Mathf.Pow(2f, adjustments.PostExposure), adjustments.Contrast * 0.01f + 1f,
                    adjustments.HueShift / 360f, adjustments.Saturation * 0.01f + 1f),
                adjustments.ColorFilter.linear,
                ColorUtils.ColorBalanceToLMSCoeffs(settings.WhiteBalance.Temperature, settings.WhiteBalance.Tint),
                shadows, split.Highlights,
                mixer.Red, mixer.Green, mixer.Blue,
                ranges.Shadows.linear, ranges.Midtones.linear, ranges.Highlights.linear,
                new(ranges.ShadowsStart, ranges.ShadowsEnd, ranges.HighlightsStart, ranges.HighlightsEnd),
                parameters
            };
            builder.UseTexture(lut, AccessFlags.Write);
            builder.SetRenderFunc(static (PassData data, ComputeGraphContext context) => {
                for (int i = 0; i < propertyNames.Length; i++)
                    context.cmd.SetComputeVectorParam(data.Shader, propertyNames[i], data.Values[i]);
                context.cmd.SetComputeTextureParam(data.Shader, data.Kernel, "_ColorGradingLUT", data.LUT);
                int groups = (data.Resolution + 3) / 4;
                context.cmd.DispatchCompute(data.Shader, data.Kernel, groups, groups, groups);
            });
            return lut;
        }
    }
}
