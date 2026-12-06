using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.RenderScale
{
    public sealed class CameraTextures
    {
        sealed class CopyPass
        {
            public TextureHandle Source;
            public Material Material;
            public Rect Viewport;
            public int ShaderPass;
        }

        public TextureHandle Color { get; private set; }
        public TextureHandle Depth { get; private set; }
        public bool HasColor { get; private set; }
        public bool HasDepth { get; private set; }

        public void Record(RenderGraph graph, TextureHandle color, TextureHandle depth,
            int width, int height, bool copyColor, bool copyDepth, Material copier)
        {
            HasColor = copyColor;
            HasDepth = copyDepth;
            Color = graph.defaultResources.blackTexture;
            Depth = graph.defaultResources.whiteTexture;
            if (copyColor) Color = Copy(graph, color, width, height,
                graph.GetTextureDesc(color).format, copier, 0, "Opaque camera color copy");
            if (copyDepth) Depth = Copy(graph, depth, width, height,
                GraphicsFormat.R32_SFloat, copier, 1, "Opaque camera depth copy");
        }

        static TextureHandle Copy(RenderGraph graph, TextureHandle source, int width, int height,
            GraphicsFormat format, Material copier, int shaderPass, string name)
        {
            var destination = graph.CreateTexture(new TextureDesc(width, height) {
                name = name, format = format, filterMode = shaderPass == 0 ? FilterMode.Bilinear : FilterMode.Point,
                wrapMode = TextureWrapMode.Clamp
            });
            using var builder = graph.AddRasterRenderPass<CopyPass>(name, out var pass);
            pass.Source = source;
            pass.Material = copier;
            pass.ShaderPass = shaderPass;
            pass.Viewport = new Rect(0, 0, width, height);
            builder.UseTexture(source, AccessFlags.Read);
            builder.SetRenderAttachment(destination, 0, AccessFlags.WriteAll);
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc(static (CopyPass data, RasterGraphContext context) => {
                context.cmd.SetViewport(data.Viewport);
                context.cmd.SetGlobalTexture("_ParticleCopySource", data.Source);
                context.cmd.DrawProcedural(Matrix4x4.identity, data.Material, data.ShaderPass, MeshTopology.Triangles, 3);
            });
            return destination;
        }
    }
}
