// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 5 (Depth of Field). Code license: MIT-0.
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.AdvancedRendering.DepthOfField
{
    // Universal Renderer アセットの Renderer Features に足して使います（第4回の Bloom と同じ足し方）。
    // DepthOfFieldEffect を付けたカメラだけ、透明な物まで描いた後、URP の後処理の前に、画面へ Depth of Field を掛けます。
    public sealed class DepthOfFieldEffectFeature : ScriptableRendererFeature
    {
        public const string ShaderName = "Hidden/AdvancedRendering/05 Depth Of Field";
        // シェーダーのパスの番号です（0〜4 は原文と同じ並び。5 は CoC を見るためのパス）。
        public const int CircleOfConfusionPass = 0, PreFilterPass = 1, BokehPass = 2, PostFilterPass = 3, CombinePass = 4, ShowCoCPass = 5;

        static readonly int BlitTextureId = Shader.PropertyToID("_BlitTexture");
        static readonly int BlitScaleBiasId = Shader.PropertyToID("_BlitScaleBias");
        static readonly int CameraDepthTextureId = Shader.PropertyToID("_CameraDepthTexture");
        static readonly int CoCTexId = Shader.PropertyToID("_CoCTex");
        static readonly int DoFTexId = Shader.PropertyToID("_DoFTex");
        static readonly int BokehRadiusId = Shader.PropertyToID("_BokehRadius");
        static readonly int FocusDistanceId = Shader.PropertyToID("_FocusDistance");
        static readonly int FocusRangeId = Shader.PropertyToID("_FocusRange");
        static readonly int BokehKernelId = Shader.PropertyToID("_BokehKernel");
        static readonly int BokehSampleCountId = Shader.PropertyToID("_BokehSampleCount");

        // ビルドに含めたいときはここへ指定します。空なら名前で探します。
        public Shader shader;

        Material material;
        DepthOfFieldPass pass;

        public override void Create()
        {
            pass = new DepthOfFieldPass { renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing };
            // URP に、カメラの深度の画像（_CameraDepthTexture）を作ってもらいます。
            pass.ConfigureInput(ScriptableRenderPassInput.Depth);
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            Camera camera = renderingData.cameraData.camera;
            if (!camera.TryGetComponent(out DepthOfFieldEffect effect) || !effect.isActiveAndEnabled) return;
            if (material == null)
            {
                Shader found = shader != null ? shader : Shader.Find(ShaderName);
                if (found == null) return;
                material = CoreUtils.CreateEngineMaterial(found);
            }
            pass.material = material;
            pass.focusDistance = effect.focusDistance;
            pass.focusRange = Mathf.Max(effect.focusRange, 0.0001f);
            pass.bokehRadius = effect.bokehRadius;
            pass.kernel = DepthOfFieldEffect.Kernel(effect.kernel);
            pass.kernelCount = DepthOfFieldEffect.KernelCount(effect.kernel);
            pass.showCoC = effect.showCoC;
            pass.requiresIntermediateTexture = true;
            renderer.EnqueuePass(pass);
        }

        protected override void Dispose(bool disposing)
        {
            CoreUtils.Destroy(material);
            material = null;
        }

        sealed class DepthOfFieldPass : ScriptableRenderPass
        {
            public Material material;
            public float focusDistance, focusRange, bokehRadius;
            public Vector4[] kernel;
            public int kernelCount;
            public bool showCoC;

            sealed class PassData
            {
                public Material material;
                public int shaderPass;
                public TextureHandle source, depth, coc, dof;
                public float focusDistance, focusRange, bokehRadius;
                public Vector4[] kernel;
                public int kernelCount;
                public MaterialPropertyBlock properties = new MaterialPropertyBlock();
            }

            public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
            {
                var resources = frameData.Get<UniversalResourceData>();
                if (resources.isActiveTargetBackBuffer) return;
                TextureHandle depth = resources.cameraDepthTexture;
                if (!depth.IsValid()) return;
                var cameraData = frameData.Get<UniversalCameraData>();
                TextureHandle source = resources.activeColorTexture;
                int width = cameraData.cameraTargetDescriptor.width, height = cameraData.cameraTargetDescriptor.height;

                // CoC は色ではなく数（負もある）なので、1 チャンネルの 16 ビット小数の画像にします（原文の RHalf）。
                TextureHandle coc = Create(renderGraph, source, width, height, GraphicsFormat.R16_SFloat, "_CoCTexture");
                // 半分の大きさの画像2枚です。α に負の CoC を入れるので、HDR でなくても小数の形式にします。
                TextureHandle dof0 = Create(renderGraph, source, width / 2, height / 2, GraphicsFormat.R16G16B16A16_SFloat, "_DoFTexture0");
                TextureHandle dof1 = Create(renderGraph, source, width / 2, height / 2, GraphicsFormat.R16G16B16A16_SFloat, "_DoFTexture1");
                // 元の絵と混ぜた結果の描き先です。カメラの色の画像と同じ形式で作り、最後にカメラの色の画像と取り替えます。
                TextureDesc resultDesc = renderGraph.GetTextureDesc(source);
                resultDesc.name = "_DepthOfFieldResult";
                resultDesc.clearBuffer = false;
                TextureHandle result = renderGraph.CreateTexture(resultDesc);

                Draw(renderGraph, "DoF Circle Of Confusion", CircleOfConfusionPass, TextureHandle.nullHandle, depth, TextureHandle.nullHandle, TextureHandle.nullHandle, coc);
                if (showCoC)
                {
                    Draw(renderGraph, "DoF Show CoC", ShowCoCPass, source, TextureHandle.nullHandle, coc, TextureHandle.nullHandle, result);
                }
                else
                {
                    Draw(renderGraph, "DoF Prefilter", PreFilterPass, source, TextureHandle.nullHandle, coc, TextureHandle.nullHandle, dof0);
                    Draw(renderGraph, "DoF Bokeh", BokehPass, dof0, TextureHandle.nullHandle, TextureHandle.nullHandle, TextureHandle.nullHandle, dof1);
                    Draw(renderGraph, "DoF Postfilter", PostFilterPass, dof1, TextureHandle.nullHandle, TextureHandle.nullHandle, TextureHandle.nullHandle, dof0);
                    Draw(renderGraph, "DoF Combine", CombinePass, source, TextureHandle.nullHandle, coc, dof0, result);
                }
                // 次のパス（URP の後処理や、画面への書き出し）は、混ぜた結果をカメラの色の画像として読みます。
                resources.cameraColor = result;
            }

            static TextureHandle Create(RenderGraph renderGraph, TextureHandle like, int width, int height, GraphicsFormat format, string name)
            {
                TextureDesc desc = renderGraph.GetTextureDesc(like);
                desc.sizeMode = TextureSizeMode.Explicit;
                desc.width = width;
                desc.height = height;
                desc.format = format;
                desc.msaaSamples = MSAASamples.None;
                desc.useMipMap = false;
                desc.clearBuffer = false;
                desc.filterMode = FilterMode.Bilinear;
                desc.wrapMode = TextureWrapMode.Clamp;
                desc.name = name;
                return renderGraph.CreateTexture(desc);
            }

            void Draw(RenderGraph renderGraph, string passName, int shaderPass, TextureHandle source, TextureHandle depth,
                TextureHandle coc, TextureHandle dof, TextureHandle destination)
            {
                using var builder = renderGraph.AddRasterRenderPass<PassData>(passName, out var data);
                data.material = material;
                data.shaderPass = shaderPass;
                data.source = source;
                data.depth = depth;
                data.coc = coc;
                data.dof = dof;
                data.focusDistance = focusDistance;
                data.focusRange = focusRange;
                data.bokehRadius = bokehRadius;
                data.kernel = kernel;
                data.kernelCount = kernelCount;
                // 読む画像を全部 Render Graph に伝えます。
                if (source.IsValid()) builder.UseTexture(source);
                if (depth.IsValid()) builder.UseTexture(depth);
                if (coc.IsValid()) builder.UseTexture(coc);
                if (dof.IsValid()) builder.UseTexture(dof);
                builder.SetRenderAttachment(destination, 0, AccessFlags.Write);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext context) =>
                {
                    MaterialPropertyBlock properties = data.properties;
                    properties.Clear();
                    if (data.source.IsValid()) properties.SetTexture(BlitTextureId, data.source);
                    if (data.depth.IsValid()) properties.SetTexture(CameraDepthTextureId, data.depth);
                    if (data.coc.IsValid()) properties.SetTexture(CoCTexId, data.coc);
                    if (data.dof.IsValid()) properties.SetTexture(DoFTexId, data.dof);
                    properties.SetVector(BlitScaleBiasId, new Vector4(1f, 1f, 0f, 0f));
                    properties.SetFloat(FocusDistanceId, data.focusDistance);
                    properties.SetFloat(FocusRangeId, data.focusRange);
                    properties.SetFloat(BokehRadiusId, data.bokehRadius);
                    properties.SetVectorArray(BokehKernelId, data.kernel);
                    properties.SetFloat(BokehSampleCountId, data.kernelCount);
                    context.cmd.DrawProcedural(Matrix4x4.identity, data.material, data.shaderPass, MeshTopology.Triangles, 3, 1, properties);
                });
            }
        }
    }
}
