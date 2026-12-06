using System;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.PostProcessing
{
    public sealed class PostFXStack : IDisposable
    {
        enum Pass { Prefilter, Horizontal, Vertical, Combine, FinalCombine }
        sealed class PassData
        {
            public TextureHandle Source, Source2;
            public Vector4 SourceSize, Threshold, SourceScaleBias, CameraRect;
            public Material Material;
            public Rect Viewport;
            public Pass Pass;
            public float Intensity;
            public bool Bicubic;
        }

        Material material;

        public TextureHandle Record(RenderGraph graph, Camera camera, TextureHandle source,
            PostFXSettings settings, int width, int height)
        {
            if (settings == null || !PostFXSettings.AreApplicableTo(camera)) return source;
            PostFXSettings.BloomSettings bloom = settings.Bloom;
            Rect viewport = camera.pixelRect;
            int viewportWidth = Mathf.Max(1, Mathf.RoundToInt(viewport.width));
            int viewportHeight = Mathf.Max(1, Mathf.RoundToInt(viewport.height));
            Vector4 cameraRect = new(viewport.width / width, viewport.height / height,
                viewport.x / width, viewport.y / height);
            if (SystemInfo.graphicsUVStartsAtTop) cameraRect.w = 1f - cameraRect.w - cameraRect.y;
            int limit = Mathf.Max(1, bloom.DownscaleLimit);
            int iterations = Mathf.Clamp(bloom.MaxIterations, 0, 16);
            if (bloom.Intensity <= 0f || iterations == 0 || viewportWidth / 2 < limit * 2 || viewportHeight / 2 < limit * 2)
                return source;

            Shader shader = settings.Shader != null ? settings.Shader : Shader.Find("Hidden/Custom SRP/11 Post FX");
            if (shader == null || !shader.isSupported) return source;
            if (material == null || material.shader != shader)
            {
                CoreUtils.Destroy(material);
                material = CoreUtils.CreateEngineMaterial(shader);
            }

            Vector4 threshold = PostFXSettings.GetThresholdVector(bloom);
            int levelWidth = viewportWidth / 2, levelHeight = viewportHeight / 2;
            TextureHandle from = CreateTexture(graph, levelWidth, levelHeight, "Bloom prefilter");
            RecordPass(graph, source, source, from, width, height, levelWidth, levelHeight,
                Pass.Prefilter, threshold, 1f, false, cameraRect);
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
                    Pass.Combine, threshold, 1f, bloom.BicubicUpsampling);
                from = combined;
                levelWidth = widths[i];
                levelHeight = heights[i];
            }
            var result = CreateTexture(graph, width, height, "Bloom result");
            RecordPass(graph, from, source, result, levelWidth, levelHeight, width, height,
                Pass.FinalCombine, threshold, bloom.Intensity, bloom.BicubicUpsampling, cameraRect);
            return result;
        }

        static TextureHandle CreateTexture(RenderGraph graph, int width, int height, string name)
        {
            return graph.CreateTexture(new TextureDesc(width, height) {
                format = GraphicsFormat.R8G8B8A8_UNorm, filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp, name = name
            });
        }

        void RecordPass(RenderGraph graph, TextureHandle source, TextureHandle source2, TextureHandle destination,
            int sourceWidth, int sourceHeight, int width, int height, Pass shaderPass,
            Vector4 threshold, float intensity, bool bicubic, Vector4? cameraRect = null)
        {
            using var builder = graph.AddRasterRenderPass<PassData>("Bloom " + shaderPass, out var pass);
            pass.Source = source;
            pass.Source2 = source2;
            pass.SourceSize = new Vector4(1f / sourceWidth, 1f / sourceHeight, sourceWidth, sourceHeight);
            pass.Threshold = threshold;
            pass.CameraRect = cameraRect ?? new Vector4(1f, 1f, 0f, 0f);
            pass.SourceScaleBias = shaderPass == Pass.Prefilter ? pass.CameraRect : new Vector4(1f, 1f, 0f, 0f);
            pass.Intensity = intensity;
            pass.Bicubic = bicubic;
            pass.Material = material;
            pass.Viewport = new Rect(0, 0, width, height);
            pass.Pass = shaderPass;
            builder.UseTexture(source, AccessFlags.Read);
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
                context.cmd.SetGlobalFloat("_BloomBicubicUpsampling", data.Bicubic ? 1f : 0f);
                context.cmd.DrawProcedural(Matrix4x4.identity, data.Material, (int)data.Pass, MeshTopology.Triangles, 3);
            });
        }

        public void Dispose() => CoreUtils.Destroy(material);
    }
}
