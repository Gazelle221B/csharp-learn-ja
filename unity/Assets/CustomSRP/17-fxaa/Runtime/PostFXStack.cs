using System;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.Fxaa
{
    public sealed class PostFXStack : IDisposable
    {
        enum Pass { Prefilter, Horizontal, Vertical, Combine, FinalCombine, PrefilterFireflies, Scatter, ScatterFinal, ToneMapping, PrepareFXAA, FXAA }
        sealed class PassData
        {
            public TextureHandle Source, Source2;
            public Vector4 SourceSize, Threshold, SourceScaleBias, CameraRect;
            public Material Material;
            public Rect Viewport;
            public Pass Pass;
            public float Intensity;
            public bool Bicubic;
            public int ToneMapping;
            public TextureHandle LUT;
            public Vector4 LUTParameters, FXAAConfig;
            public bool StoreLuma;
        }

        Material material;
        GraphicsFormat colorFormat;
        int toneMapping;
        TextureHandle colorLUT;
        Vector4 lutParameters;

        public TextureHandle Record(RenderGraph graph, Camera camera, TextureHandle source,
            PostFXSettings settings, Vector2Int bufferSize, Vector2Int outputSize, bool useHDR, FXAASettings fxaa, bool keepAlpha)
        {
            if (settings == null || !PostFXSettings.AreApplicableTo(camera)) return source;
            Shader shader = settings.Shader != null ? settings.Shader : Shader.Find("Hidden/Custom SRP/17 Post FX");
            if (shader == null || !shader.isSupported) return source;
            if (material == null || material.shader != shader)
            {
                CoreUtils.Destroy(material);
                material = CoreUtils.CreateEngineMaterial(shader);
            }

            colorFormat = useHDR ? GraphicsFormat.R16G16B16A16_SFloat : GraphicsFormat.R8G8B8A8_UNorm;
            toneMapping = (int)settings.ToneMapping;
            Vector2Int bloomSize = settings.Bloom.IgnoreRenderScale ? outputSize : bufferSize;
            TextureHandle bloomed = RecordBloom(graph, source, settings, bufferSize, bloomSize);
            TextureHandle graded = RecordFinal(graph, bloomed, settings, bufferSize, useHDR,
                bufferSize != outputSize || fxaa.Enabled, fxaa.Enabled, !keepAlpha);
            if (!fxaa.Enabled) return graded;

            // Both the input and the output match the internal camera size.
            int width = bufferSize.x, height = bufferSize.y;
            var result = CreateTexture(graph, width, height, "FXAA result", GraphicsFormat.R8G8B8A8_UNorm);
            RecordPass(graph, graded, graded, result, width, height, width, height,
                Pass.FXAA, Vector4.zero, 0f, false, storeLuma: !keepAlpha,
                fxaaConfig: new Vector4(fxaa.FixedThreshold, fxaa.RelativeThreshold,
                    Mathf.Clamp01(fxaa.SubpixelBlending), (int)fxaa.Quality));
            return result;
        }

        TextureHandle RecordFinal(RenderGraph graph, TextureHandle source, PostFXSettings settings,
            Vector2Int bufferSize, bool useHDR, bool ldr, bool useFXAA, bool storeLuma)
        {
            bool canGrade = settings.ColorLUTComputeShader != null && SystemInfo.supportsComputeShaders;
            if (!canGrade && !useFXAA) return source;
            if (canGrade) colorLUT = ColorLUTPass.Record(graph, settings, useHDR, out lutParameters);
            int width = bufferSize.x, height = bufferSize.y;
            var result = CreateTexture(graph, width, height, canGrade ? "Color grading result" : "FXAA input",
                ldr ? GraphicsFormat.R8G8B8A8_UNorm : colorFormat);
            Rect viewport = new Rect(0, 0, width, height);
            Vector4 cameraRect = new(viewport.width / width, viewport.height / height,
                viewport.x / width, viewport.y / height);
            if (SystemInfo.graphicsUVStartsAtTop) cameraRect.w = 1f - cameraRect.w - cameraRect.y;
            RecordPass(graph, source, source, result, width, height, width, height,
                canGrade ? Pass.ToneMapping : Pass.PrepareFXAA, Vector4.zero, 0f, false, cameraRect, useFXAA && storeLuma);
            return result;
        }

        TextureHandle RecordBloom(RenderGraph graph, TextureHandle source,
            PostFXSettings settings, Vector2Int bufferSize, Vector2Int bloomSize)
        {
            int width = bufferSize.x, height = bufferSize.y;
            PostFXSettings.BloomSettings bloom = settings.Bloom;
            Rect viewport = new Rect(0, 0, width, height);
            int viewportWidth = bloomSize.x, viewportHeight = bloomSize.y;
            Vector4 cameraRect = new(viewport.width / width, viewport.height / height,
                viewport.x / width, viewport.y / height);
            if (SystemInfo.graphicsUVStartsAtTop) cameraRect.w = 1f - cameraRect.w - cameraRect.y;
            int limit = Mathf.Max(1, bloom.DownscaleLimit);
            int iterations = Mathf.Clamp(bloom.MaxIterations, 0, 16);
            if (bloom.Intensity <= 0f || iterations == 0 || viewportWidth / 2 < limit * 2 || viewportHeight / 2 < limit * 2)
                return source;

            Vector4 threshold = PostFXSettings.GetThresholdVector(bloom);
            int levelWidth = viewportWidth / 2, levelHeight = viewportHeight / 2;
            TextureHandle from = CreateTexture(graph, levelWidth, levelHeight, "Bloom prefilter");
            RecordPass(graph, source, source, from, width, height, levelWidth, levelHeight,
                bloom.FadeFireflies ? Pass.PrefilterFireflies : Pass.Prefilter, threshold, 1f, false, cameraRect);
            var levels = new TextureHandle[iterations];
            var widths = new int[iterations];
            var heights = new int[iterations];
            int count = 0;
            for (int i = 0; i < iterations; i++)
            {
                int nextWidth = levelWidth / 2, nextHeight = levelHeight / 2;
                if (nextWidth < limit || nextHeight < limit) break;
                var horizontal = CreateTexture(graph, nextWidth, nextHeight, "Bloom horizontal " + i);
                var vertical = CreateTexture(graph, nextWidth, nextHeight, "Bloom vertical " + i);
                RecordPass(graph, from, from, horizontal, levelWidth, levelHeight, nextWidth, nextHeight,
                    Pass.Horizontal, threshold, 1f, false);
                RecordPass(graph, horizontal, horizontal, vertical, nextWidth, nextHeight, nextWidth, nextHeight,
                    Pass.Vertical, threshold, 1f, false);
                widths[count] = nextWidth;
                heights[count] = nextHeight;
                levels[count++] = vertical;
                from = vertical;
                levelWidth = nextWidth;
                levelHeight = nextHeight;
            }
            for (int i = count - 2; i >= 0; i--)
            {
                var combined = CreateTexture(graph, widths[i], heights[i], "Bloom reconstruction " + i);
                RecordPass(graph, from, levels[i], combined, levelWidth, levelHeight, widths[i], heights[i],
                    bloom.Mode == PostFXSettings.BloomMode.Scattering ? Pass.Scatter : Pass.Combine,
                    threshold, bloom.Mode == PostFXSettings.BloomMode.Scattering ? Mathf.Clamp(bloom.Scatter, 0.05f, 0.95f) : 1f, bloom.BicubicUpsampling);
                from = combined;
                levelWidth = widths[i];
                levelHeight = heights[i];
            }
            var result = CreateTexture(graph, width, height, "Bloom result");
            RecordPass(graph, from, source, result, levelWidth, levelHeight, width, height,
                bloom.Mode == PostFXSettings.BloomMode.Scattering ? Pass.ScatterFinal : Pass.FinalCombine,
                threshold, bloom.Mode == PostFXSettings.BloomMode.Scattering ? Mathf.Clamp(bloom.Intensity, 0f, 0.95f) : bloom.Intensity,
                bloom.BicubicUpsampling, cameraRect);
            return result;
        }

        TextureHandle CreateTexture(RenderGraph graph, int width, int height, string name, GraphicsFormat? format = null)
        {
            return graph.CreateTexture(new TextureDesc(width, height) {
                format = format ?? colorFormat, filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp, name = name
            });
        }

        void RecordPass(RenderGraph graph, TextureHandle source, TextureHandle source2, TextureHandle destination,
            int sourceWidth, int sourceHeight, int width, int height, Pass shaderPass,
            Vector4 threshold, float intensity, bool bicubic, Vector4? cameraRect = null, bool storeLuma = false, Vector4 fxaaConfig = default)
        {
            string name = shaderPass switch {
                Pass.ToneMapping => "Color grading and tone mapping",
                Pass.PrepareFXAA => "Prepare FXAA input",
                Pass.FXAA => "FXAA",
                _ => "Bloom " + shaderPass
            };
            using var builder = graph.AddRasterRenderPass<PassData>(name, out var pass);
            pass.Source = source;
            pass.Source2 = source2;
            pass.SourceSize = new Vector4(1f / sourceWidth, 1f / sourceHeight, sourceWidth, sourceHeight);
            pass.Threshold = threshold;
            pass.CameraRect = cameraRect ?? new Vector4(1f, 1f, 0f, 0f);
            pass.SourceScaleBias = (shaderPass == Pass.Prefilter || shaderPass == Pass.PrefilterFireflies) ? pass.CameraRect : new Vector4(1f, 1f, 0f, 0f);
            pass.Intensity = intensity;
            pass.ToneMapping = toneMapping;
            pass.LUT = colorLUT;
            pass.LUTParameters = lutParameters;
            pass.Bicubic = bicubic;
            pass.Material = material;
            pass.Viewport = new Rect(0, 0, width, height);
            pass.Pass = shaderPass;
            pass.StoreLuma = storeLuma;
            pass.FXAAConfig = fxaaConfig;
            builder.UseTexture(source, AccessFlags.Read);
            if (shaderPass == Pass.ToneMapping) builder.UseTexture(colorLUT, AccessFlags.Read);
            if (source2 != source) builder.UseTexture(source2, AccessFlags.Read);
            builder.SetRenderAttachment(destination, 0, AccessFlags.Write);
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc(static (PassData data, RasterGraphContext context) => {
                context.cmd.SetViewport(data.Viewport);
                context.cmd.SetGlobalTexture("_PostFXSource", data.Source);
                context.cmd.SetGlobalTexture("_PostFXSource2", data.Source2);
                context.cmd.SetGlobalVector("_PostFXSource_TexelSize", data.SourceSize);
                context.cmd.SetGlobalVector("_BloomThreshold", data.Threshold);
                context.cmd.SetGlobalVector("_PostFXSourceScaleBias", data.SourceScaleBias);
                context.cmd.SetGlobalVector("_BloomCameraRect", data.CameraRect);
                context.cmd.SetGlobalFloat("_BloomIntensity", data.Intensity);
                context.cmd.SetGlobalInt("_ToneMappingMode", data.ToneMapping);
                if (data.Pass == Pass.ToneMapping)
                {
                    context.cmd.SetGlobalTexture("_ColorGradingLUT", data.LUT);
                    context.cmd.SetGlobalVector("_ColorGradingLUTParameters", data.LUTParameters);
                }
                if (data.Pass == Pass.ToneMapping || data.Pass == Pass.PrepareFXAA || data.Pass == Pass.FXAA)
                    context.cmd.SetGlobalFloat("_FXAALumaInAlpha", data.StoreLuma ? 1f : 0f);
                if (data.Pass == Pass.FXAA)
                    context.cmd.SetGlobalVector("_FXAAConfig", data.FXAAConfig);
                context.cmd.SetGlobalFloat("_BloomBicubicUpsampling", data.Bicubic ? 1f : 0f);
                context.cmd.DrawProcedural(Matrix4x4.identity, data.Material, (int)data.Pass, MeshTopology.Triangles, 3);
            });
        }

        public void Dispose() => CoreUtils.Destroy(material);
    }
}
