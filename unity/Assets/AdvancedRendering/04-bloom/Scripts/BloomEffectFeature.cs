// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 4 (Bloom). Code license: MIT-0.
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.AdvancedRendering.Bloom
{
    // Universal Renderer アセットの Renderer Features に足して使います（Rendering 第13回の G Buffer View と同じ足し方）。
    // BloomEffect を付けたカメラだけ、透明な物まで描いた後、URP の後処理の前に、画面へ Bloom を掛けます。
    // 原文の OnRenderImage と Graphics.Blit の代わりに、Render Graph（Unity 6 の描画の組み立て方）で書いています。
    public sealed class BloomEffectFeature : ScriptableRendererFeature
    {
        public const string ShaderName = "Hidden/AdvancedRendering/04 Bloom";
        // シェーダーのパスの番号です（原文と同じ並び）。
        public const int BoxDownPrefilterPass = 0, BoxDownPass = 1, BoxUpPass = 2, ApplyBloomPass = 3, DebugBloomPass = 4;

        static readonly int FilterId = Shader.PropertyToID("_Filter");
        static readonly int IntensityId = Shader.PropertyToID("_Intensity");
        static readonly int BlitTextureId = Shader.PropertyToID("_BlitTexture");
        static readonly int BlitScaleBiasId = Shader.PropertyToID("_BlitScaleBias");

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        Material material;
        BloomPass pass;

        public override void Create()
        {
            // 透明な物まで描き終え、URP の後処理（色の調整など）を始める前です。
            pass = new BloomPass { renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing };
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            Camera camera = renderingData.cameraData.camera;
            if (!camera.TryGetComponent(out BloomEffect effect) || !effect.isActiveAndEnabled) return;
            if (material == null)
            {
                Shader found = shader != null ? shader : Shader.Find(ShaderName);
                if (found == null) return;
                material = CoreUtils.CreateEngineMaterial(found);
            }
            pass.material = material;
            pass.iterations = Mathf.Clamp(effect.iterations, 1, BloomEffect.MaxIterations);
            pass.filter = BloomEffect.FilterVector(effect.threshold, effect.softThreshold);
            pass.intensity = BloomEffect.ShaderIntensity(effect.intensity);
            pass.debug = effect.debug;
            // カメラの色を、画面そのもの（バックバッファ）ではなく、読み書きできる途中の画像に描いてもらいます。
            pass.requiresIntermediateTexture = true;
            renderer.EnqueuePass(pass);
        }

        protected override void Dispose(bool disposing)
        {
            CoreUtils.Destroy(material);
            material = null;
        }

        sealed class BloomPass : ScriptableRenderPass
        {
            public Material material;
            public int iterations;
            public Vector4 filter;
            public float intensity;
            public bool debug;

            sealed class PassData
            {
                public Material material;
                public TextureHandle source;
                public int shaderPass;
                public Vector4 filter;
                public float intensity;
                // 描く命令に、そのときの値を添えて渡す入れ物です（Rendering 第13回と同じ）。
                public MaterialPropertyBlock properties = new MaterialPropertyBlock();
            }

            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                if (resources.isActiveTargetBackBuffer) return;
                var cameraData = frameData.Get<UniversalCameraData>();
                TextureHandle source = resources.activeColorTexture;

                // 縮めた画像の作り方です。色の形式（HDR なら 1 より大きい値も持てる形式）はカメラの色の画像と同じにします。
                TextureDesc desc = renderGraph.GetTextureDesc(source);
                desc.sizeMode = TextureSizeMode.Explicit;
                desc.msaaSamples = MSAASamples.None;
                desc.useMipMap = false;
                desc.clearBuffer = false;
                desc.filterMode = FilterMode.Bilinear;
                desc.wrapMode = TextureWrapMode.Clamp;

                int width = cameraData.cameraTargetDescriptor.width / 2;
                int height = cameraData.cameraTargetDescriptor.height / 2;
                var pyramid = new TextureHandle[BloomEffect.MaxIterations];

                // 1回目：半分の大きさへ縮めながら、しきい値より明るい所だけを残します。
                TextureHandle current = pyramid[0] = CreateLevel(renderGraph, desc, width, height, 0);
                Draw(renderGraph, "Bloom Box Down Prefilter", source, current, BoxDownPrefilterPass, AccessFlags.Write);

                // 2回目から：さらに半分へ。縦か横が 2 画素より小さくなるなら、そこで止めます。
                int i = 1;
                for (; i < iterations; i++)
                {
                    width /= 2;
                    height /= 2;
                    if (height < 2 || width < 2) break;
                    pyramid[i] = CreateLevel(renderGraph, desc, width, height, i);
                    Draw(renderGraph, "Bloom Box Down", current, pyramid[i], BoxDownPass, AccessFlags.Write);
                    current = pyramid[i];
                }

                // 広げる：1つ大きい段へ、足し算で重ねます。描き先の中身（縮めたときの絵）を残すので ReadWrite です。
                for (i -= 2; i >= 0; i--)
                {
                    Draw(renderGraph, "Bloom Box Up", current, pyramid[i], BoxUpPass, AccessFlags.ReadWrite);
                    current = pyramid[i];
                }

                // 最後に、カメラの色の画像へ足します（Debug のときは、にじみだけで上書きします）。
                if (debug) Draw(renderGraph, "Bloom Debug", current, source, DebugBloomPass, AccessFlags.Write);
                else Draw(renderGraph, "Bloom Apply", current, source, ApplyBloomPass, AccessFlags.ReadWrite);
            }

            static TextureHandle CreateLevel(RenderGraph renderGraph, TextureDesc desc, int width, int height, int level)
            {
                desc.width = width;
                desc.height = height;
                desc.name = "_BloomPyramid" + level;
                return renderGraph.CreateTexture(desc);
            }

            void Draw(RenderGraph renderGraph, string passName, TextureHandle source, TextureHandle destination, int shaderPass, AccessFlags access)
            {
                using var builder = renderGraph.AddRasterRenderPass<PassData>(passName, out var data);
                data.material = material;
                data.source = source;
                data.shaderPass = shaderPass;
                data.filter = filter;
                data.intensity = intensity;
                // UseTexture：この画像を読む。SetRenderAttachment：この画像に描く、と Render Graph に伝えます。
                builder.UseTexture(source);
                builder.SetRenderAttachment(destination, 0, access);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext context) =>
                {
                    MaterialPropertyBlock properties = data.properties;
                    properties.Clear();
                    properties.SetTexture(BlitTextureId, data.source);
                    properties.SetVector(BlitScaleBiasId, new Vector4(1f, 1f, 0f, 0f));
                    properties.SetVector(FilterId, data.filter);
                    properties.SetFloat(IntensityId, data.intensity);
                    // 画面いっぱいの三角形を1つ描きます（頂点の位置は、シェーダーの Vert が番号から作ります）。
                    context.cmd.DrawProcedural(Matrix4x4.identity, data.material, data.shaderPass, MeshTopology.Triangles, 3, 1, properties);
                });
            }
        }
    }
}
