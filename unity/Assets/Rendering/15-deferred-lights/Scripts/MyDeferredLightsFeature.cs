// Adapted from Jasper Flick, Catlike Coding Rendering 15. Code license: MIT-0.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.RenderGraphModule.Util;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Rendering.DeferredLights
{
    // Universal Renderer アセットの Renderer Features に足して使います。
    // DeferredLightsView を付けたカメラだけ、URP が光を足し終えた画面を、
    // 「G バッファを書いた直後の画面（光源から直接来ない光と発光）＋自分で計算した主光源の光」で上書きします。
    public sealed class MyDeferredLightsFeature : ScriptableRendererFeature
    {
        public const string ShaderName = "Hidden/Rendering/15 My Deferred Lighting";
        // URP が G バッファを入れておく番号です（DeferredLights.cs の GBufferAlbedoIndex などと同じ）。
        public const int AlbedoIndex = 0, LightingIndex = 3;

        static readonly int ModeId = Shader.PropertyToID("_Mode");
        static readonly int DepthId = Shader.PropertyToID("_CameraDepthTexture");
        static readonly int BlitTextureId = Shader.PropertyToID("_BlitTexture");
        static readonly int BlitScaleBiasId = Shader.PropertyToID("_BlitScaleBias");
        static readonly int[] GBufferIds =
        {
            Shader.PropertyToID("_GBuffer0"), Shader.PropertyToID("_GBuffer1"), Shader.PropertyToID("_GBuffer2"),
        };

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        Material material;
        CopyLightingPass copyPass;
        LightPass lightPass;

        // G バッファを書いた直後の GBuffer3 の写しです。URP の光のパスは、この画像に光を足していきます。
        sealed class LightingCopy : ContextItem
        {
            public TextureHandle texture;
            public override void Reset() => texture = TextureHandle.nullHandle;
        }

        public override void Create()
        {
            copyPass = new CopyLightingPass { renderPassEvent = RenderPassEvent.AfterRenderingGbuffer };
            lightPass = new LightPass { renderPassEvent = RenderPassEvent.AfterRenderingDeferredLights };
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            Camera camera = renderingData.cameraData.camera;
            if (!camera.TryGetComponent(out DeferredLightsView view) || view.mode == DeferredLightsMode.URP) return;
            if (material == null)
            {
                Shader found = shader != null ? shader : Shader.Find(ShaderName);
                if (found == null) return;
                material = CoreUtils.CreateEngineMaterial(found);
            }
            renderer.EnqueuePass(copyPass);
            lightPass.material = material;
            lightPass.mode = view.mode;
            renderer.EnqueuePass(lightPass);
        }

        protected override void Dispose(bool disposing)
        {
            CoreUtils.Destroy(material);
            material = null;
        }

        sealed class CopyLightingPass : ScriptableRenderPass
        {
            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                // Forward のときは G バッファがありません。
                if (!resources.gBuffer[AlbedoIndex].IsValid()) return;
                TextureHandle lighting = resources.gBuffer[LightingIndex];
                TextureDesc desc = renderGraph.GetTextureDesc(lighting);
                desc.name = "_MyLightingCopy";
                desc.clearBuffer = false;
                var copy = frameData.GetOrCreate<LightingCopy>();
                copy.texture = renderGraph.CreateTexture(desc);
                renderGraph.AddBlitPass(lighting, copy.texture, Vector2.one, Vector2.zero, passName: "Copy GBuffer3");
            }
        }

        sealed class LightPass : ScriptableRenderPass
        {
            public Material material;
            public DeferredLightsMode mode;

            sealed class PassData
            {
                public Material material;
                public float mode;
                public TextureHandle[] gBuffer = new TextureHandle[3];
                public TextureHandle depth;
                public TextureHandle lighting;
                // 描く命令に、そのときの値を添えて渡す入れ物です（第13回と同じ）。
                public MaterialPropertyBlock properties = new MaterialPropertyBlock();
            }

            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                if (!resources.gBuffer[AlbedoIndex].IsValid() || !frameData.Contains<LightingCopy>()) return;
                TextureHandle lighting = frameData.Get<LightingCopy>().texture;
                if (!lighting.IsValid()) return;

                using var builder = renderGraph.AddRasterRenderPass<PassData>("My Deferred Lights", out var data);
                data.material = material;
                data.mode = (float)mode;
                for (int i = 0; i < data.gBuffer.Length; i++)
                {
                    data.gBuffer[i] = resources.gBuffer[i];
                    builder.UseTexture(data.gBuffer[i]);
                }
                // 深度は、物を描いたときの深度の画像をそのまま読みます（このパスは深度に書きません）。
                data.depth = resources.activeDepthTexture;
                builder.UseTexture(data.depth);
                data.lighting = lighting;
                builder.UseTexture(lighting);
                // 主光源の影の画像（シャドウマップ）は、影のパスが全体の画像として渡します。読むことを伝えておきます。
                if (resources.mainShadowsTexture.IsValid()) builder.UseTexture(resources.mainShadowsTexture);
                builder.SetRenderAttachment(resources.activeColorTexture, 0, AccessFlags.Write);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext context) =>
                {
                    MaterialPropertyBlock properties = data.properties;
                    properties.Clear();
                    for (int i = 0; i < data.gBuffer.Length; i++) properties.SetTexture(GBufferIds[i], data.gBuffer[i]);
                    properties.SetTexture(DepthId, data.depth);
                    properties.SetTexture(BlitTextureId, data.lighting);
                    properties.SetVector(BlitScaleBiasId, new Vector4(1f, 1f, 0f, 0f));
                    properties.SetFloat(ModeId, data.mode);
                    // 画面いっぱいの三角形を1つ描き、画素ごとに光を計算します。
                    context.cmd.DrawProcedural(Matrix4x4.identity, data.material, 0, MeshTopology.Triangles, 3, 1, properties);
                });
            }
        }
    }
}
