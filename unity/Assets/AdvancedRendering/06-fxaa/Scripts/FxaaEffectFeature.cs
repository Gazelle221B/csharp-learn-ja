// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 6 (FXAA). Code license: MIT-0.
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.AdvancedRendering.Fxaa
{
    // Universal Renderer アセットの Renderer Features に足して使います（第4・5回と同じ足し方）。
    // FxaaEffect を付けたカメラだけ、URP の後処理（色の調整など）が終わった後で、画面の縁のギザギザをなめらかにします。
    // 原文の OnRenderImage と Graphics.Blit の代わりに、Render Graph で書いています。
    public sealed class FxaaEffectFeature : ScriptableRendererFeature
    {
        public const string ShaderName = "Hidden/AdvancedRendering/06 FXAA";
        // シェーダーのパスの番号です（原文と同じ並び）。
        public const int LuminancePass = 0, FxaaPass = 1;

        static readonly int BlitTextureId = Shader.PropertyToID("_BlitTexture");
        static readonly int BlitScaleBiasId = Shader.PropertyToID("_BlitScaleBias");
        static readonly int ContrastThresholdId = Shader.PropertyToID("_ContrastThreshold");
        static readonly int RelativeThresholdId = Shader.PropertyToID("_RelativeThreshold");
        static readonly int SubpixelBlendingId = Shader.PropertyToID("_SubpixelBlending");
        static readonly int DebugViewId = Shader.PropertyToID("_DebugView");

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        Material material;
        FxaaPassRecorder pass;

        public override void Create()
        {
            // URP の後処理（Volume の効果と色の調整）が終わった後です。FXAA は、出来上がった 0〜1 の絵を見て縁を探すからです。
            pass = new FxaaPassRecorder { renderPassEvent = RenderPassEvent.AfterRenderingPostProcessing };
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            Camera camera = renderingData.cameraData.camera;
            if (!camera.TryGetComponent(out FxaaEffect effect) || !effect.isActiveAndEnabled) return;
            if (material == null)
            {
                Shader found = shader != null ? shader : Shader.Find(ShaderName);
                if (found == null) return;
                material = CoreUtils.CreateEngineMaterial(found);
                pass.green = new LocalKeyword(found, "LUMINANCE_GREEN");
                pass.lowQuality = new LocalKeyword(found, "LOW_QUALITY");
                pass.gamma = new LocalKeyword(found, "GAMMA_BLENDING");
            }
            pass.material = material;
            pass.settings = new Settings
            {
                calculate = effect.luminanceSource == LuminanceMode.Calculate,
                contrastThreshold = effect.contrastThreshold,
                relativeThreshold = effect.relativeThreshold,
                subpixelBlending = effect.subpixelBlending,
                lowQuality = effect.lowQuality,
                // Gamma のプロジェクトでは、画像の色はもともと Gamma の目盛りなので、直す必要がありません。
                // Green のときは明るさのパスを通らないので、色を Gamma に直す場所がありません（原文も同じ）。
                gamma = effect.gammaBlending && effect.luminanceSource == LuminanceMode.Calculate &&
                    QualitySettings.activeColorSpace == ColorSpace.Linear,
                debugView = (int)effect.debugView,
            };
            // カメラの色を、画面そのもの（バックバッファ）ではなく、読み書きできる途中の画像に描いてもらいます。
            pass.requiresIntermediateTexture = true;
            renderer.EnqueuePass(pass);
        }

        protected override void Dispose(bool disposing)
        {
            CoreUtils.Destroy(material);
            material = null;
        }

        struct Settings
        {
            public bool calculate, lowQuality, gamma;
            public float contrastThreshold, relativeThreshold, subpixelBlending;
            public int debugView;
        }

        sealed class FxaaPassRecorder : ScriptableRenderPass
        {
            public Material material;
            public Settings settings;
            public LocalKeyword green, lowQuality, gamma;

            sealed class PassData
            {
                public Material material;
                public TextureHandle source;
                public int shaderPass;
                public Settings settings;
                public LocalKeyword green, lowQuality, gamma;
                public MaterialPropertyBlock properties = new MaterialPropertyBlock();
            }

            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                if (resources.isActiveTargetBackBuffer) return;
                TextureHandle source = resources.activeColorTexture;

                TextureDesc desc = renderGraph.GetTextureDesc(source);
                desc.msaaSamples = MSAASamples.None;
                desc.useMipMap = false;
                desc.clearBuffer = false;
                // 縁を探すときも混ぜるときも、画素と画素の間を読みます。間を読むと、まわりの画素を混ぜた色が返ります（Bilinear）。
                desc.filterMode = FilterMode.Bilinear;
                desc.wrapMode = TextureWrapMode.Clamp;

                TextureHandle input = source;
                if (settings.calculate)
                {
                    // 明るさを入れる α が要るので、色の画像の形式によらず、α のある 16 ビット小数の画像にします。
                    TextureDesc luminanceDesc = desc;
                    luminanceDesc.format = GraphicsFormat.R16G16B16A16_SFloat;
                    luminanceDesc.name = "_FxaaLuminance";
                    input = renderGraph.CreateTexture(luminanceDesc);
                    Draw(renderGraph, "FXAA Luminance", source, input, LuminancePass);
                }

                // 結果の描き先です。カメラの色の画像と同じ形式で作り、最後にカメラの色の画像と取り替えます（第5回と同じ）。
                TextureDesc resultDesc = desc;
                resultDesc.name = "_FxaaResult";
                TextureHandle result = renderGraph.CreateTexture(resultDesc);
                Draw(renderGraph, "FXAA", input, result, FxaaPass);
                resources.cameraColor = result;
            }

            void Draw(RenderGraph renderGraph, string passName, TextureHandle source, TextureHandle destination, int shaderPass)
            {
                using var builder = renderGraph.AddRasterRenderPass<PassData>(passName, out var data);
                data.material = material;
                data.source = source;
                data.shaderPass = shaderPass;
                data.settings = settings;
                data.green = green;
                data.lowQuality = lowQuality;
                data.gamma = gamma;
                builder.UseTexture(source);
                builder.SetRenderAttachment(destination, 0, AccessFlags.Write);
                // マテリアルのキーワードを、このカメラの設定に合わせて描く直前に切り替えるので、それを Render Graph に伝えます。
                builder.AllowGlobalStateModification(true);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext context) =>
                {
                    Settings s = data.settings;
                    context.cmd.SetKeyword(data.material, data.green, !s.calculate);
                    context.cmd.SetKeyword(data.material, data.lowQuality, s.lowQuality);
                    context.cmd.SetKeyword(data.material, data.gamma, s.gamma);
                    MaterialPropertyBlock properties = data.properties;
                    properties.Clear();
                    properties.SetTexture(BlitTextureId, data.source);
                    properties.SetVector(BlitScaleBiasId, new Vector4(1f, 1f, 0f, 0f));
                    properties.SetFloat(ContrastThresholdId, s.contrastThreshold);
                    properties.SetFloat(RelativeThresholdId, s.relativeThreshold);
                    properties.SetFloat(SubpixelBlendingId, s.subpixelBlending);
                    properties.SetFloat(DebugViewId, s.debugView);
                    context.cmd.DrawProcedural(Matrix4x4.identity, data.material, data.shaderPass, MeshTopology.Triangles, 3, 1, properties);
                });
            }
        }
    }
}
