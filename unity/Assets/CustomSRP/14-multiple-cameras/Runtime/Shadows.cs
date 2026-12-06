using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.MultipleCameras
{
    public sealed class Shadows
    {
        public readonly Vector4[] LightData = new Vector4[4];
        readonly Matrix4x4[] matrices = new Matrix4x4[16];
        readonly Vector4[] spheres = new Vector4[4], cascadeData = new Vector4[4];
        readonly Matrix4x4[] views = new Matrix4x4[16], projections = new Matrix4x4[16];
        readonly int[] lightIndices = new int[4];
        readonly float[] slopeBias = new float[4];
        readonly OtherShadows otherShadows = new();
        int lightCount, cascadeCount, split, tileSize;
        ShadowSettings settings;
        bool useShadowMask;
        sealed class Pass
        {
            public Shadows Shadows;
            public RendererListHandle[] Renderers;
        }

        public TextureHandle Record(RenderGraph graph, ScriptableRenderContext context,
            CullingResults culling, ShadowSettings settings, Lighting.LightData localLights,
            out TextureHandle otherAtlas, uint cameraLightMask = uint.MaxValue)
        {
            this.settings = settings;
            lightCount = 0;
            useShadowMask = false;
            cascadeCount = Mathf.Clamp(settings.CascadeCount, 1, 4);
            for (int i = 0; i < LightData.Length; i++) LightData[i] = new Vector4(0, 0, 0, -1);
            int directionalIndex = 0;
            for (int i = 0; i < culling.visibleLights.Length && directionalIndex < 4; i++)
            {
                VisibleLight visible = culling.visibleLights[i];
                if (visible.lightType != LightType.Directional ||
                    (visible.light != null && (visible.light.renderingLayerMask & cameraLightMask) == 0) ||
                    (visible.light != null && visible.light.bakingOutput.isBaked &&
                    visible.light.bakingOutput.lightmapBakeType == LightmapBakeType.Baked)) continue;
                Light light = visible.light;
                if (light.shadows != LightShadows.None && light.shadowStrength > 0f)
                {
                    LightBakingOutput baking = light.bakingOutput;
                    int channel = -1;
                    if (baking.lightmapBakeType == LightmapBakeType.Mixed &&
                        baking.mixedLightingMode == MixedLightingMode.Shadowmask)
                    {
                        channel = baking.occlusionMaskChannel;
                        useShadowMask = true;
                    }
                    if (culling.GetShadowCasterBounds(i, out _))
                    {
                        lightIndices[lightCount] = i;
                        slopeBias[lightCount] = light.shadowBias;
                        LightData[directionalIndex] = new Vector4(light.shadowStrength,
                            lightCount * cascadeCount, light.shadowNormalBias, channel);
                        lightCount++;
                    }
                    else LightData[directionalIndex] = new Vector4(-light.shadowStrength, 0, 0, channel);
                }
                directionalIndex++;
            }
            otherShadows.Reserve(culling, localLights, settings);
            useShadowMask |= otherShadows.UseShadowMask;
            split = ShadowSettings.AtlasSplit(lightCount * cascadeCount);
            int atlasSize = Mathf.Clamp(Mathf.NextPowerOfTwo(settings.AtlasSize), 256, 8192);
            tileSize = atlasSize / split;
            int tileCount = lightCount * cascadeCount;
            var splitBuffer = new NativeArray<ShadowSplitData>(tileCount + otherShadows.TileCount, Allocator.Temp);
            var perLight = new NativeArray<LightShadowCasterCullingInfo>(culling.visibleLights.Length, Allocator.Temp);
            for (int lightIndex = 0; lightIndex < lightCount; lightIndex++)
            {
                int visibleIndex = lightIndices[lightIndex];
                for (int cascade = 0; cascade < cascadeCount; cascade++)
                {
                    int tile = lightIndex * cascadeCount + cascade;
                    culling.ComputeDirectionalShadowMatricesAndCullingPrimitives(visibleIndex,
                        cascade, cascadeCount, settings.CascadeRatios, tileSize,
                        culling.visibleLights[visibleIndex].light.shadowNearPlane,
                        out views[tile], out projections[tile], out ShadowSplitData data);
                    data.shadowCascadeBlendCullingFactor = Mathf.Max(0f, 0.8f - settings.CascadeFade);
                    splitBuffer[tile] = data;
                    matrices[tile] = AtlasMatrix(projections[tile] * views[tile], tile, split);
                    if (lightIndex == 0)
                    {
                        Vector4 sphere = data.cullingSphere;
                        float texelSize = 2f * sphere.w / tileSize;
                        float filterSize = texelSize * ((int)settings.Filter + 1);
                        sphere.w = Mathf.Max(0.001f, sphere.w - filterSize);
                        sphere.w *= sphere.w;
                        spheres[cascade] = sphere;
                        cascadeData[cascade] = new Vector4(1f / sphere.w, filterSize * 1.4142136f, 0f, 0f);
                    }
                }
                perLight[visibleIndex] = new LightShadowCasterCullingInfo {
                    splitRange = new RangeInt(lightIndex * cascadeCount, cascadeCount),
                    projectionType = BatchCullingProjectionType.Orthographic
                };
            }
            otherShadows.PrepareTiles(culling, splitBuffer, perLight, tileCount, localLights);
            if (splitBuffer.Length > 0)
                context.CullShadowCasters(culling, new ShadowCastersCullingInfos {
                    splitBuffer = splitBuffer, perLightInfos = perLight
                });
            otherAtlas = otherShadows.Record(graph, culling);
            var atlas = graph.CreateTexture(new TextureDesc(lightCount > 0 ? atlasSize : 1,
                lightCount > 0 ? atlasSize : 1) {
                depthBufferBits = DepthBits.Depth32, isShadowMap = true, clearBuffer = true,
                filterMode = UnityEngine.FilterMode.Bilinear, name = "Directional shadow atlas"
            });
            using var builder = graph.AddRasterRenderPass<Pass>("Directional shadow atlas", out var pass);
            pass.Shadows = this;
            pass.Renderers = new RendererListHandle[tileCount];
            for (int light = 0; light < lightCount; light++)
                for (int cascade = 0; cascade < cascadeCount; cascade++)
                {
                    int tile = light * cascadeCount + cascade;
                    var drawing = DrawingSettings(culling, lightIndices[light], cascade);
                    pass.Renderers[tile] = graph.CreateShadowRendererList(ref drawing);
                    builder.UseRendererList(pass.Renderers[tile]);
                }
            builder.SetRenderAttachmentDepth(atlas, AccessFlags.Write);
            builder.SetGlobalTextureAfterPass(atlas, Shader.PropertyToID("_DirectionalShadowAtlas"));
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc((Pass data, RasterGraphContext ctx) => {
                Shadows shadows = data.Shadows;
                ctx.cmd.SetGlobalFloat("_ShadowPancaking", 1f);
                for (int tile = 0; tile < data.Renderers.Length; tile++)
                {
                    Vector2Int offset = ShadowSettings.TileOffset(tile, shadows.split);
                    ctx.cmd.SetViewport(new Rect(offset.x * shadows.tileSize, offset.y * shadows.tileSize,
                        shadows.tileSize, shadows.tileSize));
                    ctx.cmd.SetViewProjectionMatrices(shadows.views[tile], shadows.projections[tile]);
                    ctx.cmd.SetGlobalDepthBias(0f, shadows.slopeBias[tile / shadows.cascadeCount]);
                    ctx.cmd.DrawRendererList(data.Renderers[tile]);
                }
                ctx.cmd.SetGlobalDepthBias(0f, 0f);
                ctx.cmd.SetGlobalFloat("_ShadowPancaking", 0f);
            });
            return atlas;
        }

        public void SetGlobals(RasterCommandBuffer commands)
        {
            CoreUtils.SetKeyword(commands, "_SHADOW_MASK_ALWAYS", useShadowMask &&
                QualitySettings.shadowmaskMode == ShadowmaskMode.Shadowmask);
            CoreUtils.SetKeyword(commands, "_SHADOW_MASK_DISTANCE", useShadowMask &&
                QualitySettings.shadowmaskMode == ShadowmaskMode.DistanceShadowmask);
            commands.SetGlobalVectorArray("_DirectionalLightShadowData", LightData);
            commands.SetGlobalMatrixArray("_DirectionalShadowMatrices", matrices);
            commands.SetGlobalVectorArray("_CascadeCullingSpheres", spheres);
            commands.SetGlobalVectorArray("_CascadeData", cascadeData);
            commands.SetGlobalInt("_CascadeCount", lightCount > 0 ? cascadeCount : 0);
            float fade = 1f - settings.CascadeFade;
            commands.SetGlobalVector("_ShadowDistanceFade", new Vector4(1f / Mathf.Max(0.01f, settings.MaxDistance),
                1f / Mathf.Max(0.001f, settings.DistanceFade), 1f / Mathf.Max(0.001f, 1f - fade * fade), 0f));
            commands.SetGlobalVector("_ShadowAtlasSize", new Vector4(1f / (tileSize * split), tileSize * split,
                (int)settings.Filter, (int)settings.Blend));
            otherShadows.SetGlobals(commands);
        }

        internal static bool UsesShadowMask(Light light) =>
            light.bakingOutput.lightmapBakeType == LightmapBakeType.Mixed &&
            light.bakingOutput.mixedLightingMode == MixedLightingMode.Shadowmask;

        internal static ShadowDrawingSettings DrawingSettings(CullingResults culling, int visibleIndex, int splitIndex) =>
            new(culling, visibleIndex) {
                splitIndex = splitIndex,
                useRenderingLayerMaskTest = true,
                objectsFilter = UsesShadowMask(culling.visibleLights[visibleIndex].light) &&
                    QualitySettings.shadowmaskMode == ShadowmaskMode.Shadowmask
                    ? ShadowObjectsFilter.DynamicOnly : ShadowObjectsFilter.AllObjects
            };

        public static Matrix4x4 AtlasMatrix(Matrix4x4 matrix, int tile, int split)
        {
            if (SystemInfo.usesReversedZBuffer)
                for (int column = 0; column < 4; column++) matrix[2, column] = -matrix[2, column];
            Vector2Int offset = ShadowSettings.TileOffset(tile, split);
            for (int column = 0; column < 4; column++)
            {
                matrix[0, column] = (0.5f * (matrix[0, column] + matrix[3, column]) + offset.x * matrix[3, column]) / split;
                matrix[1, column] = (0.5f * (matrix[1, column] + matrix[3, column]) + offset.y * matrix[3, column]) / split;
                matrix[2, column] = 0.5f * (matrix[2, column] + matrix[3, column]);
            }
            return matrix;
        }
    }
}
