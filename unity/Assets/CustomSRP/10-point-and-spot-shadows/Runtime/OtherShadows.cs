using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.PointAndSpotShadows
{
    public sealed class OtherShadows
    {
        public const int MaxTiles = 16;
        const int PointFaceCount = 6;
        const float SqrtTwo = 1.4142136f;
        static readonly int atlasId = Shader.PropertyToID("_OtherShadowAtlas");

        struct Reservation
        {
            public int VisibleIndex, LocalIndex, FaceCount;
            public float SlopeBias, NormalBias;
        }

        sealed class AtlasPass
        {
            public OtherShadows Shadows;
            public RendererListHandle[] Renderers;
        }

        readonly Reservation[] lights = new Reservation[MaxTiles];
        readonly bool[] ready = new bool[MaxTiles];
        readonly Matrix4x4[] views = new Matrix4x4[MaxTiles], projections = new Matrix4x4[MaxTiles];
        readonly Matrix4x4[] matrices = new Matrix4x4[MaxTiles];
        readonly Vector4[] tileData = new Vector4[MaxTiles];
        int lightCount, atlasSize, split, tileSize;
        ShadowSettings.FilterMode filter;
        public int TileCount { get; private set; }
        public bool UseShadowMask { get; private set; }

        internal void Reserve(CullingResults culling, Lighting.LightData localLights, ShadowSettings settings)
        {
            lightCount = TileCount = 0;
            UseShadowMask = false;
            filter = settings.OtherFilter;
            atlasSize = Mathf.Clamp(Mathf.NextPowerOfTwo(settings.OtherAtlasSize), 256, 8192);
            for (int index = 0; index < localLights.Count; index++)
            {
                int visibleIndex = localLights.VisibleIndices[index];
                VisibleLight visible = culling.visibleLights[visibleIndex];
                Light light = visible.light;
                if (light == null || light.shadows == LightShadows.None || light.shadowStrength <= 0f)
                {
                    localLights.Shadows[index] = new Vector4(0f, 0f, 0f, -1f);
                    continue;
                }

                bool mixed = Shadows.UsesShadowMask(light);
                int channel = mixed ? light.bakingOutput.occlusionMaskChannel : -1;
                UseShadowMask |= mixed;
                bool point = visible.lightType == LightType.Point;
                int faceCount = point ? PointFaceCount : 1;
                if (TileCount + faceCount > MaxTiles || !culling.GetShadowCasterBounds(visibleIndex, out _))
                {
                    localLights.Shadows[index] = new Vector4(-light.shadowStrength, 0f, 0f, channel);
                    continue;
                }

                lights[lightCount++] = new Reservation {
                    VisibleIndex = visibleIndex, LocalIndex = index, FaceCount = faceCount,
                    SlopeBias = light.shadowBias, NormalBias = light.shadowNormalBias
                };
                localLights.Shadows[index] = new Vector4(light.shadowStrength, TileCount, point ? 1f : 0f, channel);
                TileCount += faceCount;
            }
            split = ShadowSettings.AtlasSplit(TileCount);
            tileSize = atlasSize / split;
        }

        internal void PrepareTiles(CullingResults culling, NativeArray<ShadowSplitData> splits,
            NativeArray<LightShadowCasterCullingInfo> perLight, int firstSplit, Lighting.LightData localLights)
        {
            int firstTile = 0;
            for (int lightIndex = 0; lightIndex < lightCount; lightIndex++)
            {
                Reservation light = lights[lightIndex];
                bool point = light.FaceCount == PointFaceCount;
                float pointFilterSize = 2f / tileSize * ((int)filter + 1);
                float bias = light.NormalBias * pointFilterSize * SqrtTwo;
                float fovPadding = 2f * Mathf.Atan(1f + bias + pointFilterSize) * Mathf.Rad2Deg - 90f;
                bool valid = true;
                for (int face = 0; face < light.FaceCount; face++)
                {
                    int tile = firstTile + face;
                    ShadowSplitData data;
                    if (point)
                    {
                        valid &= culling.ComputePointShadowMatricesAndCullingPrimitives(light.VisibleIndex,
                            (CubemapFace)face, fovPadding, out views[tile], out projections[tile], out data);
                        views[tile].SetRow(1, -views[tile].GetRow(1));
                    }
                    else
                    {
                        valid = culling.ComputeSpotShadowMatricesAndCullingPrimitives(light.VisibleIndex,
                            out views[tile], out projections[tile], out data);
                        if (valid) bias /= projections[tile].m00;
                    }
                    splits[firstSplit + tile] = data;
                    matrices[tile] = Shadows.AtlasMatrix(projections[tile] * views[tile], tile, split);
                    Vector2Int offset = ShadowSettings.TileOffset(tile, split);
                    float border = 0.5f / atlasSize;
                    tileData[tile] = new Vector4(offset.x / (float)split + border, offset.y / (float)split + border,
                        1f / split - 2f * border, bias);
                }
                ready[lightIndex] = valid;
                if (valid)
                    perLight[light.VisibleIndex] = new LightShadowCasterCullingInfo {
                        splitRange = new RangeInt(firstSplit + firstTile, light.FaceCount),
                        projectionType = BatchCullingProjectionType.Perspective
                    };
                else
                    localLights.Shadows[light.LocalIndex].x *= -1f;
                firstTile += light.FaceCount;
            }
        }

        internal TextureHandle Record(RenderGraph graph, CullingResults culling)
        {
            bool hasTiles = TileCount > 0;
            var atlas = hasTiles ? graph.CreateTexture(new TextureDesc(atlasSize, atlasSize) {
                depthBufferBits = DepthBits.Depth32, isShadowMap = true, clearBuffer = true,
                filterMode = UnityEngine.FilterMode.Bilinear, name = "Point and spot shadow atlas"
            }) : graph.defaultResources.defaultShadowTexture;

            using var builder = graph.AddRasterRenderPass<AtlasPass>("Point and spot shadow atlas", out var pass);
            pass.Shadows = this;
            pass.Renderers = new RendererListHandle[TileCount];
            int tile = 0;
            for (int lightIndex = 0; lightIndex < lightCount; lightIndex++)
            {
                Reservation light = lights[lightIndex];
                for (int face = 0; face < light.FaceCount; face++, tile++)
                {
                    if (!ready[lightIndex]) continue;
                    var drawing = Shadows.DrawingSettings(culling, light.VisibleIndex, face);
                    pass.Renderers[tile] = graph.CreateShadowRendererList(ref drawing);
                    builder.UseRendererList(pass.Renderers[tile]);
                }
            }
            if (hasTiles) builder.SetRenderAttachmentDepth(atlas, AccessFlags.Write);
            builder.SetGlobalTextureAfterPass(atlas, atlasId);
            builder.AllowGlobalStateModification(true);
            builder.SetRenderFunc(static (AtlasPass data, RasterGraphContext ctx) =>
                data.Shadows.DrawTiles(data.Renderers, ctx.cmd));
            return atlas;
        }

        void DrawTiles(RendererListHandle[] renderers, RasterCommandBuffer commands)
        {
            if (renderers.Length == 0) return;
            commands.SetGlobalFloat("_ShadowPancaking", 0f);
            int tile = 0;
            for (int lightIndex = 0; lightIndex < lightCount; lightIndex++)
            {
                Reservation light = lights[lightIndex];
                for (int face = 0; face < light.FaceCount; face++, tile++)
                {
                    if (!ready[lightIndex]) continue;
                    Vector2Int offset = ShadowSettings.TileOffset(tile, split);
                    commands.SetViewport(new Rect(offset.x * tileSize, offset.y * tileSize, tileSize, tileSize));
                    commands.SetViewProjectionMatrices(views[tile], projections[tile]);
                    commands.SetGlobalDepthBias(0f, light.SlopeBias);
                    commands.DrawRendererList(renderers[tile]);
                }
            }
            commands.SetGlobalDepthBias(0f, 0f);
        }

        internal void SetGlobals(RasterCommandBuffer commands)
        {
            commands.SetGlobalMatrixArray("_OtherShadowMatrices", matrices);
            commands.SetGlobalVectorArray("_OtherShadowTiles", tileData);
            commands.SetGlobalVector("_OtherShadowAtlasSize", new Vector4(1f / atlasSize, atlasSize, (int)filter, 0f));
        }
    }
}
