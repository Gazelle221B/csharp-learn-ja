using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;

namespace CSharpLearn.CustomSRP.MultipleCameras
{
    public static class Lighting
    {
        public const int MaxOtherLights = 64;

        public sealed class LightData
        {
            public readonly Vector4[] Colors = new Vector4[MaxOtherLights];
            public readonly Vector4[] Positions = new Vector4[MaxOtherLights];
            public readonly Vector4[] Directions = new Vector4[MaxOtherLights];
            public readonly Vector4[] SpotAngles = new Vector4[MaxOtherLights];
            public readonly Vector4[] Masks = new Vector4[MaxOtherLights];
            public readonly Vector4[] Shadows = new Vector4[MaxOtherLights];
            public readonly int[] VisibleIndices = new int[MaxOtherLights];
            public int Count;
            public bool PerObject;
        }

        public static LightData Collect(CullingResults culling, bool perObject, uint cameraLightMask = uint.MaxValue)
        {
            var data = new LightData { PerObject = perObject };
            var indices = perObject ? culling.GetLightIndexMap(Allocator.Temp) : default;
            try
            {
                if (perObject)
                    for (int i = 0; i < indices.Length; i++) indices[i] = -1;
                for (int i = 0; i < culling.visibleLights.Length; i++)
                {
                    VisibleLight visible = culling.visibleLights[i];
                    Light light = visible.light;
                    if ((light != null && (light.renderingLayerMask & cameraLightMask) == 0) ||
                        (visible.lightType != LightType.Point && visible.lightType != LightType.Spot) ||
                        data.Count == MaxOtherLights || (light != null && light.bakingOutput.isBaked &&
                        light.bakingOutput.lightmapBakeType == LightmapBakeType.Baked)) continue;
                    int index = data.Count++;
                    if (perObject) indices[i] = index;
                    data.Masks[index] = EncodeMask(light != null ? unchecked((uint)light.renderingLayerMask) : uint.MaxValue);
                    data.Colors[index] = visible.finalColor;
                    Vector4 position = visible.localToWorldMatrix.GetColumn(3);
                    position.w = 1f / Mathf.Max(visible.range * visible.range, 0.00001f);
                    data.Positions[index] = position;
                    data.Directions[index] = -visible.localToWorldMatrix.GetColumn(2);
                    data.SpotAngles[index] = visible.lightType == LightType.Spot
                        ? SpotAngleParameters(light.innerSpotAngle, visible.spotAngle) : new Vector4(0, 1, 0, 0);
                    data.VisibleIndices[index] = i;
                }
                if (perObject) culling.SetLightIndexMap(indices);
            }
            finally { if (indices.IsCreated) indices.Dispose(); }
            return data;
        }

        public static void SetGlobals(RasterCommandBuffer commands, LightData data)
        {
            CoreUtils.SetKeyword(commands, "_LIGHTS_PER_OBJECT", data.PerObject);
            commands.SetGlobalVectorArray("_OtherLightMasks", data.Masks);
            commands.SetGlobalInt("_OtherLightCount", data.Count);
            commands.SetGlobalVectorArray("_OtherLightColors", data.Colors);
            commands.SetGlobalVectorArray("_OtherLightPositions", data.Positions);
            commands.SetGlobalVectorArray("_OtherLightDirections", data.Directions);
            commands.SetGlobalVectorArray("_OtherLightSpotAngles", data.SpotAngles);
            commands.SetGlobalVectorArray("_OtherLightShadowData", data.Shadows);
        }

        public static Vector4 EncodeMask(uint mask) => new(mask & 65535u, mask >> 16, 0f, 0f);

        public static float DistanceAttenuation(float distance, float range)
        {
            float squared = Mathf.Max(distance * distance, 0.00001f);
            float normalized = squared / Mathf.Max(range * range, 0.00001f);
            float fade = Mathf.Clamp01(1f - normalized * normalized);
            return fade * fade / squared;
        }

        public static Vector4 SpotAngleParameters(float innerDegrees, float outerDegrees)
        {
            float innerCos = Mathf.Cos(innerDegrees * Mathf.Deg2Rad * 0.5f);
            float outerCos = Mathf.Cos(outerDegrees * Mathf.Deg2Rad * 0.5f);
            float inverse = 1f / Mathf.Max(innerCos - outerCos, 0.001f);
            return new Vector4(inverse, -outerCos * inverse, 0, 0);
        }

        public static float SpotAttenuation(float cosine, float innerDegrees, float outerDegrees)
        {
            Vector4 angles = SpotAngleParameters(innerDegrees, outerDegrees);
            float fade = Mathf.Clamp01(cosine * angles.x + angles.y);
            return fade * fade;
        }

        public static float DiffuseFactor(Vector3 normal, Vector3 towardLight) =>
            Mathf.Clamp01(Vector3.Dot(normal.normalized, towardLight.normalized));

        public static Vector3 Evaluate(Vector3 baseColor, float metallic, float smoothness,
            Vector3 normal, Vector3 towardLight, Vector3 towardCamera, Vector3 lightColor)
        {
            Vector3 halfVector = (towardLight.normalized + towardCamera.normalized).normalized;
            float roughness = Mathf.Pow(1f - smoothness, 2f);
            float roughness2 = Mathf.Pow(Mathf.Max(roughness, 0.0078125f), 2f);
            float nh2 = Mathf.Pow(Mathf.Clamp01(Vector3.Dot(normal.normalized, halfVector)), 2f);
            float lh2 = Mathf.Pow(Mathf.Clamp01(Vector3.Dot(towardLight.normalized, halfVector)), 2f);
            float d2 = Mathf.Pow(nh2 * (roughness2 - 1f) + 1.00001f, 2f);
            float strength = roughness2 / (d2 * Mathf.Max(0.1f, lh2) * (roughness * 4f + 2f));
            Vector3 diffuse = baseColor * (0.96f * (1f - metallic));
            Vector3 specular = Vector3.Lerp(Vector3.one * 0.04f, baseColor, metallic);
            return Vector3.Scale(diffuse + specular * strength, lightColor) * DiffuseFactor(normal, towardLight);
        }
    }
}
