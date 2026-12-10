// Adapted from Jasper Flick, Catlike Coding Rendering 13. Code license: MIT-0.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.RenderGraphModule.Util;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Rendering.DeferredShading
{
    // Universal Renderer アセットの Renderer Features に足して使います。
    // GBufferView を付けたカメラだけ、透明な物まで描いた後の画面を、G バッファの1枚に置き換えます。
    // Render Graph（Unity 6 の描画の組み立て方）で書いています。
    public sealed class GBufferViewFeature : ScriptableRendererFeature
    {
        public const string ShaderName = "Hidden/Rendering/13 GBuffer View";
        // URP が G バッファを入れておく番号です（DeferredLights.cs の GBufferAlbedoIndex などと同じ）。
        public const int AlbedoIndex = 0, SpecularIndex = 1, NormalIndex = 2, LightingIndex = 3;

        static readonly int ChannelId = Shader.PropertyToID("_Channel");
        static readonly int BlitTextureId = Shader.PropertyToID("_BlitTexture");
        static readonly int BlitScaleBiasId = Shader.PropertyToID("_BlitScaleBias");
        static readonly int[] GBufferIds =
        {
            Shader.PropertyToID("_GBuffer0"), Shader.PropertyToID("_GBuffer1"), Shader.PropertyToID("_GBuffer2"),
        };

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        Material material;
        CopyIndirectPass copyPass;
        ViewPass viewPass;

        // GBuffer3（光源から直接来ない光と発光）は、光のパスが光を足すと消えてしまいます。
        // そこで、G バッファを書いた直後に写しておき、同じフレームの後のパスへ渡します。
        sealed class IndirectCopy : ContextItem
        {
            public TextureHandle texture;
            public override void Reset() => texture = TextureHandle.nullHandle;
        }

        public override void Create()
        {
            copyPass = new CopyIndirectPass { renderPassEvent = RenderPassEvent.AfterRenderingGbuffer };
            viewPass = new ViewPass { renderPassEvent = RenderPassEvent.AfterRenderingTransparents };
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            Camera camera = renderingData.cameraData.camera;
            if (!camera.TryGetComponent(out GBufferView view) || view.channel == GBufferChannel.Off) return;
            if (material == null)
            {
                Shader found = shader != null ? shader : Shader.Find(ShaderName);
                if (found == null) return;
                material = CoreUtils.CreateEngineMaterial(found);
            }
            if (view.channel == GBufferChannel.Indirect) renderer.EnqueuePass(copyPass);
            viewPass.material = material;
            viewPass.channel = view.channel;
            viewPass.requiresIntermediateTexture = true;
            renderer.EnqueuePass(viewPass);
        }

        protected override void Dispose(bool disposing)
        {
            CoreUtils.Destroy(material);
            material = null;
        }

        sealed class CopyIndirectPass : ScriptableRenderPass
        {
            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                // Forward のときは G バッファがありません。
                if (!resources.gBuffer[AlbedoIndex].IsValid()) return;
                TextureHandle lighting = resources.gBuffer[LightingIndex];
                TextureDesc desc = renderGraph.GetTextureDesc(lighting);
                desc.name = "_IndirectCopy";
                desc.clearBuffer = false;
                var copy = frameData.GetOrCreate<IndirectCopy>();
                copy.texture = renderGraph.CreateTexture(desc);
                renderGraph.AddBlitPass(lighting, copy.texture, Vector2.one, Vector2.zero, passName: "Copy GBuffer3");
            }
        }

        sealed class ViewPass : ScriptableRenderPass
        {
            public Material material;
            public GBufferChannel channel;

            sealed class PassData
            {
                public Material material;
                public float channel;
                public TextureHandle[] gBuffer = new TextureHandle[3];
                public TextureHandle indirect;
                // 描く命令に、そのときの値を添えて渡す入れ物です。マテリアルそのものを書き換えると、
                // 命令が実際に GPU で動く時点の値が使われるので、命令ごとの値はこちらで渡します。
                public MaterialPropertyBlock properties = new MaterialPropertyBlock();
            }

            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                if (!resources.gBuffer[AlbedoIndex].IsValid()) return;
                TextureHandle indirect = TextureHandle.nullHandle;
                if (channel == GBufferChannel.Indirect)
                {
                    if (!frameData.Contains<IndirectCopy>()) return;
                    indirect = frameData.Get<IndirectCopy>().texture;
                    if (!indirect.IsValid()) return;
                }

                using var builder = renderGraph.AddRasterRenderPass<PassData>("GBuffer View", out var data);
                data.material = material;
                data.channel = (float)channel;
                for (int i = 0; i < data.gBuffer.Length; i++)
                {
                    data.gBuffer[i] = resources.gBuffer[i];
                    // UseTexture：このパスでこの画像を読む、と Render Graph に伝えます。
                    builder.UseTexture(data.gBuffer[i]);
                }
                data.indirect = indirect;
                if (indirect.IsValid()) builder.UseTexture(indirect);
                // SetRenderAttachment：このパスの描き先です。画面の色の画像に上書きします。
                builder.SetRenderAttachment(resources.activeColorTexture, 0, AccessFlags.Write);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext context) =>
                {
                    MaterialPropertyBlock properties = data.properties;
                    properties.Clear();
                    for (int i = 0; i < data.gBuffer.Length; i++) properties.SetTexture(GBufferIds[i], data.gBuffer[i]);
                    properties.SetFloat(ChannelId, data.channel);
                    properties.SetVector(BlitScaleBiasId, new Vector4(1f, 1f, 0f, 0f));
                    // Indirect のときは、写しておいた GBuffer3 を _BlitTexture として読みます。
                    properties.SetTexture(BlitTextureId, data.indirect.IsValid() ? data.indirect : data.gBuffer[0]);
                    // 画面いっぱいの三角形を1つ描きます（頂点の位置はシェーダーの Vert が番号から作ります）。
                    context.cmd.DrawProcedural(Matrix4x4.identity, data.material, 0, MeshTopology.Triangles, 3, 1, properties);
                });
            }
        }
    }
}
