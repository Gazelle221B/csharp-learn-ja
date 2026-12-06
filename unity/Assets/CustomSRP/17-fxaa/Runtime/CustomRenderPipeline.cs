using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.Fxaa
{
    public sealed partial class CustomRenderPipeline : RenderPipeline
    {
        readonly CustomRenderPipelineAsset settings;
        readonly Shadows shadows = new();
        readonly PostFXStack postFX = new();
        readonly CameraTextures cameraTextures = new();
        readonly Material textureCopier = CoreUtils.CreateEngineMaterial(Shader.Find("Hidden/Custom SRP/17 Camera Textures"));
        Lighting.LightData localLights;
        TextureHandle shadowAtlas, otherShadowAtlas;
        readonly bool previousLinearIntensity;
        readonly SupportedRenderingFeatures previousFeatures;
        readonly RenderGraph graph = new("Custom SRP 17");
        readonly Material present;
        readonly Material error = CoreUtils.CreateEngineMaterial(Shader.Find("Hidden/InternalErrorShader"));
        sealed class CameraBuffers
        {
            public RenderTexture Color, Depth;
            public RTHandle ColorHandle, DepthHandle;
        }
        readonly Dictionary<object, CameraBuffers> buffers = new();
        static readonly CameraSettings defaultCameraSettings = new();
        CameraSettings cameraSettings;
        Rect localViewport;
        sealed class ClearPass { public Color Color; public Rect Viewport; public Material Material; }
        static readonly ShaderTagId[] unsupportedTags = {
            new("Always"), new("ForwardBase"), new("PrepassBase"), new("Vertex"),
            new("VertexLMRGBM"), new("VertexLM"), new("UniversalForward"), new("UniversalForwardOnly")
        };

        sealed class DrawPass
        {
            public RendererListHandle Renderers;
            public Rect Viewport;
            public Vector4[] Colors, Directions, Masks;
            public int Count;
            public Matrix4x4 View, Projection;
            public Shadows Shadows;
            public Lighting.LightData LocalLights;
            public TextureHandle ColorCopy, DepthCopy;
            public Vector4 BufferSize, DepthParams, TextureAvailability;
        }
#if UNITY_EDITOR
        sealed class GizmoPass
        {
            public RendererListHandle Renderers;
            public TextureHandle Color, Depth;
            public Rect Viewport;
        }
#endif
        sealed class PresentPass { public TextureHandle Source; public Material Material; public Rect Viewport; public bool FlipY, EncodeSRGB, DepthOnly, Bicubic; public Vector4 SourceSize; public CameraSettings.FinalBlendMode Blend; }

        public CustomRenderPipeline(CustomRenderPipelineAsset settings)
        {
            this.settings = settings;
            previousFeatures = SupportedRenderingFeatures.active;
            SupportedRenderingFeatures.active = new SupportedRenderingFeatures {
                defaultMixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.Shadowmask,
                mixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.Shadowmask,
                lightmapBakeTypes = LightmapBakeType.Baked | LightmapBakeType.Mixed | LightmapBakeType.Realtime,
                lightmapsModes = LightmapsMode.NonDirectional,
                lightProbeProxyVolumes = true
            };
            previousLinearIntensity = GraphicsSettings.lightsUseLinearIntensity;
            GraphicsSettings.lightsUseLinearIntensity = true;
            present = CoreUtils.CreateEngineMaterial(settings.PresentShader != null ? settings.PresentShader :
                Shader.Find("Hidden/Custom SRP/17 Present"));
            InitializeForEditor();
        }

        protected override void Render(ScriptableRenderContext context, List<Camera> cameras)
        {
            GraphicsSettings.useScriptableRenderPipelineBatching = settings.UseSRPBatcher;
            BeginContextRendering(context, cameras);
            cameras.Sort(static (a, b) => {
                int targetOrder = (a.targetTexture == null).CompareTo(b.targetTexture == null);
                return targetOrder != 0 ? targetOrder : a.depth.CompareTo(b.depth);
            });
            foreach (Camera camera in cameras)
            {
                BeginCameraRendering(context, camera);
                RenderCamera(context, camera);
                EndCameraRendering(context, camera);
            }
            EndContextRendering(context, cameras);
            graph.EndFrame();
        }

        void RenderCamera(ScriptableRenderContext context, Camera camera)
        {
#if UNITY_EDITOR
            if (camera.cameraType == CameraType.SceneView)
                ScriptableRenderContext.EmitWorldGeometryForSceneView(camera);
#endif
            if (!camera.TryGetCullingParameters(out var parameters)) return;
            parameters.shadowDistance = Mathf.Min(settings.Shadows.MaxDistance, camera.farClipPlane);
            CullingResults culling = context.Cull(ref parameters);
            context.SetupCameraProperties(camera);
            cameraSettings = camera.TryGetComponent<CustomRenderPipelineCamera>(out var customCamera)
                ? customCamera.Settings : defaultCameraSettings;
            uint lightMask = cameraSettings.MaskLights ? cameraSettings.RenderingLayerMask : uint.MaxValue;
            PostFXSettings cameraPostFX = cameraSettings.OverridePostFX ? cameraSettings.PostFX : settings.PostFX;
            bool reflection = camera.cameraType == CameraType.Reflection;
            bool copyColor = reflection ? settings.CopyColorReflection : settings.CopyColor && cameraSettings.CopyColor;
            bool copyDepth = reflection ? settings.CopyDepthReflection : settings.CopyDepth && cameraSettings.CopyDepth;
            Vector2Int outputSize = new(Mathf.Max(1, camera.pixelWidth), Mathf.Max(1, camera.pixelHeight));
            float renderScale = camera.cameraType == CameraType.SceneView || camera.cameraType == CameraType.Preview
                ? 1f : cameraSettings.GetRenderScale(settings.RenderScale);
            Vector2Int bufferSize = CameraBufferSettings.GetBufferSize(outputSize.x, outputSize.y, renderScale);
            bool scaled = bufferSize != outputSize;
            bool separateCamera = scaled || copyColor || copyDepth || (cameraPostFX != null && PostFXSettings.AreApplicableTo(camera)) ||
                cameraSettings.FinalBlend.Source != BlendMode.One || cameraSettings.FinalBlend.Destination != BlendMode.Zero;
            CommandBuffer commands = CommandBufferPool.Get();
            RTHandle previousColorHandle = null;
            RenderTexture previousColor = null;
            try
            {
                graph.BeginRecording(new RenderGraphParameters {
                    commandBuffer = commands, scriptableRenderContext = context,
                    currentFrameIndex = Time.frameCount, executionId = camera.GetEntityId(), generateDebugData = true
                });
                localLights = Lighting.Collect(culling, settings.UseLightsPerObject, lightMask);
                shadowAtlas = shadows.Record(graph, context, culling, settings.Shadows, localLights, out otherShadowAtlas, lightMask);
                int targetWidth = camera.targetTexture != null ? camera.targetTexture.width : Screen.width;
                int targetHeight = camera.targetTexture != null ? camera.targetTexture.height : Screen.height;
                int width = separateCamera ? bufferSize.x : targetWidth;
                int height = separateCamera ? bufferSize.y : targetHeight;
                localViewport = separateCamera ? new Rect(0, 0, width, height) : camera.pixelRect;
                bool useHDR = camera.cameraType == CameraType.Reflection || (settings.AllowHDR && camera.allowHDR);
                RenderTextureFormat colorFormat = useHDR ? RenderTextureFormat.ARGBHalf : RenderTextureFormat.ARGB32;
                RenderTargetIdentifier destination = camera.targetTexture != null
                    ? new RenderTargetIdentifier(camera.targetTexture) : new RenderTargetIdentifier(BuiltinRenderTextureType.CameraTarget);
                bool created = !buffers.TryGetValue(destination, out CameraBuffers target) ||
                    target.Color.width != targetWidth || target.Color.height != targetHeight;
                if (created)
                {
                    if (target != null) ReleaseBuffers(target);
                    target = new CameraBuffers();
                    target.Color = new RenderTexture(targetWidth, targetHeight, 0, colorFormat, RenderTextureReadWrite.Linear);
                    target.Depth = new RenderTexture(new RenderTextureDescriptor(targetWidth, targetHeight) {
                        graphicsFormat = GraphicsFormat.None,
                        depthStencilFormat = SystemInfo.GetGraphicsFormat(DefaultFormat.DepthStencil), msaaSamples = 1
                    });
                    target.Color.Create(); target.Depth.Create();
                    target.ColorHandle = RTHandles.Alloc(target.Color);
                    target.DepthHandle = RTHandles.Alloc(target.Depth);
                    buffers[destination] = target;
                }
                if (!created && target.Color.format != colorFormat)
                {
                    // A camera can change HDR while retaining the picture and depth of earlier cameras.
                    previousColor = target.Color;
                    previousColorHandle = target.ColorHandle;
                    target.Color = new RenderTexture(targetWidth, targetHeight, 0, colorFormat, RenderTextureReadWrite.Linear);
                    target.Color.Create();
                    target.ColorHandle = RTHandles.Alloc(target.Color);
                }
                TextureHandle backingColor = graph.ImportTexture(target.ColorHandle, new ImportResourceParams {
                    clearOnFirstUse = created, clearColor = Color.clear
                });
                TextureHandle backingDepth = graph.ImportTexture(target.DepthHandle, new ImportResourceParams {
                    clearOnFirstUse = created || (!separateCamera && camera.clearFlags != CameraClearFlags.Nothing)
                });
                var replace = new CameraSettings.FinalBlendMode { Source = BlendMode.One, Destination = BlendMode.Zero };
                if (previousColorHandle != null)
                    RecordCopy("Preserve HDR camera color", graph.ImportTexture(previousColorHandle), backingColor,
                        new Rect(0, 0, targetWidth, targetHeight), replace);
                TextureHandle color = backingColor, depth = backingDepth;
                if (separateCamera)
                {
                    color = graph.CreateTexture(new TextureDesc(width, height) {
                        format = useHDR ? GraphicsFormat.R16G16B16A16_SFloat : GraphicsFormat.R8G8B8A8_UNorm,
                        clearBuffer = true, clearColor = Color.clear, name = "Camera color", filterMode = FilterMode.Bilinear
                    });
                    depth = graph.CreateTexture(new TextureDesc(width, height) {
                        depthBufferBits = DepthBits.Depth32, clearBuffer = true, name = "Camera depth"
                    });
                }
                if (camera.clearFlags == CameraClearFlags.Color || camera.clearFlags == CameraClearFlags.Skybox)
                {
                    using var builder = graph.AddRasterRenderPass<ClearPass>("Clear camera rectangle", out var pass);
                    pass.Color = CoreUtils.ConvertSRGBToActiveColorSpace(camera.backgroundColor);
                    pass.Viewport = localViewport; pass.Material = present;
                    builder.SetRenderAttachment(color, 0, AccessFlags.ReadWrite);
                    builder.AllowGlobalStateModification(true);
                    builder.SetRenderFunc(static (ClearPass data, RasterGraphContext ctx) => {
                        ctx.cmd.SetViewport(data.Viewport);
                        ctx.cmd.SetGlobalColor("_CustomClearColor", data.Color);
                        ctx.cmd.DrawProcedural(Matrix4x4.identity, data.Material, 1, MeshTopology.Triangles, 3);
                    });
                }
                RecordGeometry("Opaque", camera, culling, color, depth, false, false);
                if (camera.clearFlags == CameraClearFlags.Skybox && RenderSettings.skybox != null)
                {
                    var sky = graph.CreateSkyboxRendererList(camera);
                    using var builder = graph.AddRasterRenderPass<DrawPass>("Skybox", out var pass);
                    pass.Renderers = sky; pass.Viewport = localViewport;
                    builder.UseRendererList(sky);
                    builder.SetRenderAttachment(color, 0, AccessFlags.ReadWrite);
                    builder.SetRenderAttachmentDepth(depth, AccessFlags.Read);
                    builder.SetRenderFunc(static (DrawPass data, RasterGraphContext ctx) => {
                        ctx.cmd.SetViewport(data.Viewport);
                        ctx.cmd.DrawRendererList(data.Renderers);
                    });
                }
                cameraTextures.Record(graph, color, depth, width, height, copyColor, copyDepth, textureCopier);
                RecordGeometry("Transparent", camera, culling, color, depth, true, false);
                RecordGeometry("Unsupported shaders", camera, culling, color, depth, false, true);
#if UNITY_EDITOR
                RecordGizmos(camera, color, depth, GizmoSubset.PreImageEffects);
#endif
                FXAASettings fxaa = settings.FXAA;
                fxaa.Enabled &= camera.cameraType == CameraType.Game && cameraSettings.AllowFXAA;
                color = postFX.Record(graph, camera, color, cameraPostFX, bufferSize, outputSize,
                    useHDR, fxaa, cameraSettings.KeepAlpha);
#if UNITY_EDITOR
                RecordGizmos(camera, color, depth, GizmoSubset.PostImageEffects);
#endif
                if (separateCamera)
                {
                    bool bicubic = CameraBufferSettings.IsBicubicRescaling(settings.BicubicRescaling, bufferSize, outputSize);
                    RecordCopy(scaled ? "Rescale and composite camera rectangle" : "Composite camera rectangle",
                        color, backingColor, camera.pixelRect, cameraSettings.FinalBlend,
                        bicubicSourceSize: bicubic ? bufferSize : default);
                    RecordCopy("Preserve camera depth", depth, backingDepth, camera.pixelRect, replace, depthOnly: true);
                }
                var output = graph.ImportBackbuffer(destination, new RenderTargetInfo {
                    width = targetWidth, height = targetHeight, volumeDepth = 1, msaaSamples = 1,
                    format = camera.targetTexture != null ? camera.targetTexture.graphicsFormat : SystemInfo.GetGraphicsFormat(DefaultFormat.LDR)
                });
                RecordCopy("Present", backingColor, output, new Rect(0, 0, targetWidth, targetHeight), replace,
                    camera.targetTexture == null && SystemInfo.graphicsUVStartsAtTop,
                    camera.targetTexture == null && Display.main.requiresSrgbBlitToBackbuffer);
                graph.EndRecordingAndExecute();
                context.ExecuteCommandBuffer(commands);
                context.Submit();
            }
            finally
            {
                previousColorHandle?.Release();
                CoreUtils.Destroy(previousColor);
                CommandBufferPool.Release(commands);
            }
        }

        void RecordCopy(string name, TextureHandle source, TextureHandle destination, Rect viewport,
            CameraSettings.FinalBlendMode blend, bool flipY = false, bool encodeSRGB = false, bool depthOnly = false, Vector2Int bicubicSourceSize = default)
        {
            using var builder = graph.AddRasterRenderPass<PresentPass>(name, out var pass);
            pass.Source = source; pass.Material = present; pass.Viewport = viewport;
            pass.Blend = blend; pass.FlipY = flipY; pass.EncodeSRGB = encodeSRGB; pass.DepthOnly = depthOnly;
            pass.Bicubic = bicubicSourceSize.x > 0;
            if (pass.Bicubic)
                pass.SourceSize = new Vector4(bicubicSourceSize.x, bicubicSourceSize.y,
                    1f / bicubicSourceSize.x, 1f / bicubicSourceSize.y);
            builder.UseTexture(source, AccessFlags.Read);
            if (depthOnly) builder.SetRenderAttachmentDepth(destination, AccessFlags.ReadWrite);
            else builder.SetRenderAttachment(destination, 0, AccessFlags.ReadWrite);
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc(static (PresentPass data, RasterGraphContext ctx) => {
                ctx.cmd.SetViewport(data.Viewport);
                ctx.cmd.SetGlobalFloat("_FinalSrcBlend", (float)data.Blend.Source);
                ctx.cmd.SetGlobalFloat("_FinalDstBlend", (float)data.Blend.Destination);
                ctx.cmd.SetGlobalTexture("_CustomSource", data.Source);
                ctx.cmd.SetGlobalFloat("_CustomFlipY", data.FlipY ? 1f : 0f);
                ctx.cmd.SetGlobalFloat("_CustomEncodeSRGB", data.EncodeSRGB ? 1f : 0f);
                ctx.cmd.SetGlobalFloat("_CustomBicubic", data.Bicubic ? 1f : 0f);
                ctx.cmd.SetGlobalVector("_CustomSourceSize", data.SourceSize);
                ctx.cmd.DrawProcedural(Matrix4x4.identity, data.Material, data.DepthOnly ? 2 : 0, MeshTopology.Triangles, 3);
            });
        }

#if UNITY_EDITOR
        void RecordGizmos(Camera camera, TextureHandle color, TextureHandle depth, GizmoSubset subset)
        {
            if (!UnityEditor.Handles.ShouldRenderGizmos() ||
                camera.sceneViewFilterMode == Camera.SceneViewFilterMode.ShowFiltered) return;
            // Gizmo callbacks can change render targets, so they require their own graph pass.
            using var builder = graph.AddUnsafePass<GizmoPass>("Editor gizmos " + subset, out var pass);
            pass.Renderers = graph.CreateGizmoRendererList(camera, subset);
            pass.Color = color;
            pass.Depth = depth;
            pass.Viewport = localViewport;
            builder.UseTexture(color, AccessFlags.ReadWrite);
            builder.UseTexture(depth, AccessFlags.ReadWrite);
            builder.UseRendererList(pass.Renderers);
            builder.AllowPassCulling(false);
            builder.SetRenderFunc(static (GizmoPass data, UnsafeGraphContext ctx) => {
                ctx.cmd.SetRenderTarget(data.Color, data.Depth);
                ctx.cmd.SetViewport(data.Viewport);
                ctx.cmd.DrawRendererList(data.Renderers);
            });
        }
#endif

        void RecordGeometry(string name, Camera camera, CullingResults culling,
            TextureHandle color, TextureHandle depth, bool transparent, bool unsupported)
        {
            var sorting = new SortingSettings(camera) {
                criteria = transparent ? SortingCriteria.CommonTransparent : SortingCriteria.CommonOpaque
            };
            var drawing = new DrawingSettings(new ShaderTagId("SRPDefaultUnlit"), sorting) {
                enableInstancing = settings.UseGPUInstancing, perObjectData = PerObjectData.ReflectionProbes | PerObjectData.Lightmaps | PerObjectData.LightProbe |
                    PerObjectData.LightProbeProxyVolume | PerObjectData.ShadowMask |
                    PerObjectData.OcclusionProbe | PerObjectData.OcclusionProbeProxyVolume |
                    (settings.UseLightsPerObject ? PerObjectData.LightData | PerObjectData.LightIndices : PerObjectData.None)
            };
            drawing.SetShaderPassName(1, new ShaderTagId("CustomLit"));
            if (unsupported)
            {
                for (int i = 0; i < unsupportedTags.Length; i++) drawing.SetShaderPassName(i, unsupportedTags[i]);
                drawing.overrideMaterial = error;
            }
            var filtering = new FilteringSettings(unsupported ? RenderQueueRange.all :
                transparent ? RenderQueueRange.transparent : RenderQueueRange.opaque, camera.cullingMask, cameraSettings.RenderingLayerMask);
            var renderers = graph.CreateRendererList(new RendererListParams(culling, drawing, filtering));
            using var builder = graph.AddRasterRenderPass<DrawPass>(name, out var pass);
            pass.Renderers = renderers; pass.Viewport = localViewport;
            pass.View = camera.worldToCameraMatrix;
            pass.Projection = camera.projectionMatrix;
            pass.ColorCopy = transparent ? cameraTextures.Color : graph.defaultResources.blackTexture;
            pass.DepthCopy = transparent ? cameraTextures.Depth : graph.defaultResources.whiteTexture;
            var bufferDesc = graph.GetTextureDesc(color);
            pass.BufferSize = new Vector4(1f / bufferDesc.width, 1f / bufferDesc.height, bufferDesc.width, bufferDesc.height);
            pass.DepthParams = new Vector4(camera.nearClipPlane, camera.farClipPlane, camera.orthographic ? 1f : 0f, 0f);
            pass.TextureAvailability = new Vector4(transparent && cameraTextures.HasColor ? 1 : 0, transparent && cameraTextures.HasDepth ? 1 : 0, 0, 0);
            pass.Shadows = shadows;
            pass.LocalLights = localLights;
            pass.Count = 0;
            pass.Colors = new Vector4[4]; pass.Directions = new Vector4[4]; pass.Masks = new Vector4[4];
            for (int i = 0; i < culling.visibleLights.Length && pass.Count < 4; i++)
            {
                VisibleLight light = culling.visibleLights[i];
                if (light.lightType != LightType.Directional ||
                    (cameraSettings.MaskLights && light.light != null && (light.light.renderingLayerMask & cameraSettings.RenderingLayerMask) == 0) ||
                    (light.light != null && light.light.bakingOutput.isBaked &&
                    light.light.bakingOutput.lightmapBakeType == LightmapBakeType.Baked)) continue;
                pass.Masks[pass.Count] = Lighting.EncodeMask(light.light != null ? unchecked((uint)light.light.renderingLayerMask) : uint.MaxValue);
                pass.Colors[pass.Count] = light.finalColor;
                pass.Directions[pass.Count] = -light.localToWorldMatrix.GetColumn(2);
                pass.Count++;
            }
            builder.UseRendererList(renderers);
            builder.UseTexture(pass.ColorCopy, AccessFlags.Read);
            builder.UseTexture(pass.DepthCopy, AccessFlags.Read);
            builder.UseTexture(shadowAtlas, AccessFlags.Read);
            builder.UseTexture(otherShadowAtlas, AccessFlags.Read);
            builder.SetRenderAttachment(color, 0, AccessFlags.ReadWrite);
            builder.SetRenderAttachmentDepth(depth, transparent ? AccessFlags.Read : AccessFlags.ReadWrite);
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc((DrawPass data, RasterGraphContext ctx) => {
                ctx.cmd.SetViewport(data.Viewport);
                ctx.cmd.SetViewProjectionMatrices(data.View, data.Projection);
                ctx.cmd.SetGlobalMatrix("_ParticleViewMatrix", data.View);
                ctx.cmd.SetGlobalVector("_ParticleDepthParams", data.DepthParams);
                ctx.cmd.SetGlobalVector("_CameraBufferSize", data.BufferSize);
                ctx.cmd.SetGlobalVector("_CameraTextureAvailability", data.TextureAvailability);
                ctx.cmd.SetGlobalTexture("_CameraColorTexture", data.ColorCopy);
                ctx.cmd.SetGlobalTexture("_CameraDepthTexture", data.DepthCopy);
                data.Shadows.SetGlobals(ctx.cmd);
                Lighting.SetGlobals(ctx.cmd, data.LocalLights);
                ctx.cmd.SetGlobalVectorArray("_DirectionalLightMasks", data.Masks);
                ctx.cmd.SetGlobalInt("_DirectionalLightCount", data.Count);
                ctx.cmd.SetGlobalVectorArray("_DirectionalLightColors", data.Colors);
                ctx.cmd.SetGlobalVectorArray("_DirectionalLightDirections", data.Directions);
                ctx.cmd.DrawRendererList(data.Renderers);
            });
        }

        static void ReleaseBuffers(CameraBuffers target)
        {
            target.ColorHandle.Release(); target.DepthHandle.Release();
            CoreUtils.Destroy(target.Color); CoreUtils.Destroy(target.Depth);
        }

        protected override void Dispose(bool disposing)
        {
            GraphicsSettings.lightsUseLinearIntensity = previousLinearIntensity;
            SupportedRenderingFeatures.active = previousFeatures;
            DisposeForEditor();
            graph.Cleanup();
            postFX.Dispose();
            foreach (CameraBuffers target in buffers.Values) ReleaseBuffers(target);
            buffers.Clear();
            CoreUtils.Destroy(textureCopier);
            CoreUtils.Destroy(present);
            CoreUtils.Destroy(error);
            base.Dispose(disposing);
        }
    }
}
