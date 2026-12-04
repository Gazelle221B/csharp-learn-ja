using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace UnityVerify
{
    public sealed class ScreenShadowResolve : ScriptableRendererFeature
    {
        private const string MainShadows = "_MAIN_LIGHT_SHADOWS";
        private const string ScreenShadows = "_MAIN_LIGHT_SHADOWS_SCREEN";

        private Material material;
        private ResolvePass resolve;
        private RestorePass restore;

        public static Camera LastResolvedCamera { get; private set; }

        public override void Create()
        {
            if (material == null)
            {
                material = CoreUtils.CreateEngineMaterial("Hidden/Universal Render Pipeline/ScreenSpaceShadows");
            }
            resolve = new ResolvePass(material);
            restore = new RestorePass();
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            if (material == null || !renderingData.shadowData.supportsMainLightShadows) return;
            renderer.EnqueuePass(resolve);
            renderer.EnqueuePass(restore);
        }

        protected override void Dispose(bool disposing) => CoreUtils.Destroy(material);

        private sealed class ResolvePass : ScriptableRenderPass
        {
            private readonly Material material;

            private sealed class PassData
            {
                public Material Material;
                public Camera Camera;
            }

            public ResolvePass(Material material)
            {
                this.material = material;
                renderPassEvent = RenderPassEvent.AfterRenderingPrePasses + 1;
                ConfigureInput(ScriptableRenderPassInput.Depth);
            }

            public override void RecordRenderGraph(RenderGraph graph, ContextContainer frame)
            {
                var resources = frame.Get<UniversalResourceData>();
                var cameraData = frame.Get<UniversalCameraData>();
                var descriptor = cameraData.cameraTargetDescriptor;
                descriptor.depthStencilFormat = GraphicsFormat.None;
                descriptor.graphicsFormat = GraphicsFormat.R8_UNorm;
                descriptor.msaaSamples = 1;
                var mask = UniversalRenderer.CreateRenderGraphTexture(graph, descriptor, "検証用スクリーン空間シャドウ", false);

                // URP 17.6 の内蔵 Feature と同じシェーダーで深度とメインライトの影を合成する。
                // このバッチ描画では、出力先を Raster Pass のアタッチメントに明示する。
                using var builder = graph.AddRasterRenderPass<PassData>("検証用スクリーン空間シャドウの生成", out var data);
                data.Material = material;
                data.Camera = cameraData.camera;
                builder.UseTexture(resources.cameraDepthTexture);
                builder.SetRenderAttachment(mask, 0);
                builder.SetGlobalTextureAfterPass(mask, Shader.PropertyToID("_ScreenSpaceShadowmapTexture"));
                builder.AllowGlobalStateModification(true);
                builder.SetRenderFunc(static (PassData pass, RasterGraphContext context) =>
                {
                    Blitter.BlitTexture(context.cmd, new Vector4(1f, 1f, 0f, 0f), pass.Material, 0);
                    context.cmd.DisableShaderKeyword(MainShadows);
                    context.cmd.EnableShaderKeyword(ScreenShadows);
                    LastResolvedCamera = pass.Camera;
                });
            }
        }

        private sealed class RestorePass : ScriptableRenderPass
        {
            private sealed class PassData { }

            public RestorePass() => renderPassEvent = RenderPassEvent.AfterRenderingOpaques;

            public override void RecordRenderGraph(RenderGraph graph, ContextContainer frame)
            {
                using var builder = graph.AddRasterRenderPass<PassData>("検証用シャドウキーワードの復元", out _);
                builder.AllowGlobalStateModification(true);
                builder.SetRenderFunc(static (PassData _, RasterGraphContext context) =>
                {
                    context.cmd.DisableShaderKeyword(ScreenShadows);
                    context.cmd.EnableShaderKeyword(MainShadows);
                });
            }
        }
    }
}
