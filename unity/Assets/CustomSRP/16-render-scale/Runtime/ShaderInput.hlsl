#ifndef CUSTOM_SRP_SHADER_INPUT_INCLUDED
#define CUSTOM_SRP_SHADER_INPUT_INCLUDED
CBUFFER_START(UnityPerDraw)
    float4x4 unity_ObjectToWorld;
    float4x4 unity_WorldToObject;
    float4 unity_LODFade;
    float4 unity_WorldTransformParams;
    float4 unity_RenderingLayer;
    float4 unity_PackedLightIndices;
    half4 unity_LightData;
    float4 unity_ProbesOcclusion;
    float4 unity_SpecCube0_HDR;
    float4 unity_LightmapST;
    float4 unity_DynamicLightmapST;
    float4 unity_SHAr, unity_SHAg, unity_SHAb;
    float4 unity_SHBr, unity_SHBg, unity_SHBb, unity_SHC;
    float4 unity_ProbeVolumeParams;
    float4x4 unity_ProbeVolumeWorldToObject;
    float4 unity_ProbeVolumeSizeInv;
    float4 unity_ProbeVolumeMin;
CBUFFER_END
float4x4 unity_MatrixVP;
float3 _WorldSpaceCameraPos;
#define UNITY_MATRIX_M unity_ObjectToWorld
#define UNITY_MATRIX_I_M unity_WorldToObject
#if defined(_SHADOW_MASK_ALWAYS) || defined(_SHADOW_MASK_DISTANCE)
#define SHADOWS_SHADOWMASK
#endif
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityInstancing.hlsl"
TEXTURE2D(_BaseMap);
TEXTURE2D(_EmissionMap);
TEXTURE2D(_MaskMap);
TEXTURE2D(_DetailMap);
TEXTURE2D(_NormalMap);
TEXTURE2D(_DetailNormalMap);
SAMPLER(sampler_DetailMap);
SAMPLER(sampler_BaseMap);
UNITY_INSTANCING_BUFFER_START(UnityPerMaterial)
    UNITY_DEFINE_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DEFINE_INSTANCED_PROP(float4, _BaseMap_ST)
    UNITY_DEFINE_INSTANCED_PROP(float4, _DetailMap_ST)
    UNITY_DEFINE_INSTANCED_PROP(float, _Occlusion)
    UNITY_DEFINE_INSTANCED_PROP(float, _DetailAlbedo)
    UNITY_DEFINE_INSTANCED_PROP(float, _DetailSmoothness)
    UNITY_DEFINE_INSTANCED_PROP(float, _NormalScale)
    UNITY_DEFINE_INSTANCED_PROP(float, _DetailNormalScale)
    UNITY_DEFINE_INSTANCED_PROP(float4, _EmissionColor)
    UNITY_DEFINE_INSTANCED_PROP(float, _ZWrite)
    UNITY_DEFINE_INSTANCED_PROP(float, _Cutoff)
    UNITY_DEFINE_INSTANCED_PROP(float, _Metallic)
    UNITY_DEFINE_INSTANCED_PROP(float, _Smoothness)
    UNITY_DEFINE_INSTANCED_PROP(float, _Fresnel)
    UNITY_DEFINE_INSTANCED_PROP(float, _NearFadeDistance)
    UNITY_DEFINE_INSTANCED_PROP(float, _NearFadeRange)
    UNITY_DEFINE_INSTANCED_PROP(float, _SoftParticlesDistance)
    UNITY_DEFINE_INSTANCED_PROP(float, _SoftParticlesRange)
    UNITY_DEFINE_INSTANCED_PROP(float, _DistortionStrength)
    UNITY_DEFINE_INSTANCED_PROP(float, _DistortionBlend)
UNITY_INSTANCING_BUFFER_END(UnityPerMaterial)

bool LightAffectsObject(float4 encodedMask)
{
    uint lightMask = (uint)encodedMask.x | ((uint)encodedMask.y << 16);
    return (asuint(unity_RenderingLayer.x) & lightMask) != 0;
}
float FinalAlpha(float alpha)
{
    return UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _ZWrite) > 0.5 ? 1.0 : alpha;
}

struct InputConfig
{
    float2 baseUV, detailUV;
    bool useMask, useDetail;
};
InputConfig GetInputConfig(float2 baseUV, float2 detailUV = 0)
{
    InputConfig config;
    config.baseUV = baseUV;
    config.detailUV = detailUV;
    config.useMask = false;
    config.useDetail = false;
#if defined(_MASK_MAP)
    config.useMask = true;
#endif
#if defined(_DETAIL_MAP)
    config.useDetail = true;
#endif
    return config;
}
float2 TransformDetailUV(float2 uv)
{
    float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DetailMap_ST);
    return uv * st.xy + st.zw;
}
float4 GetMask(InputConfig config)
{
    if (config.useMask) return SAMPLE_TEXTURE2D(_MaskMap, sampler_BaseMap, config.baseUV);
    return 1;
}
float4 GetDetail(InputConfig config)
{
    if (config.useDetail)
        return SAMPLE_TEXTURE2D(_DetailMap, sampler_DetailMap, config.detailUV) * 2 - 1;
    return 0;
}
float4 GetBase(InputConfig config)
{
    float4 map = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, config.baseUV);
    if (config.useDetail)
    {
        float detail = GetDetail(config).r * UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DetailAlbedo);
        map.rgb = lerp(sqrt(map.rgb), detail < 0 ? 0 : 1, abs(detail) * GetMask(config).b);
        map.rgb *= map.rgb;
    }
    return map * UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor);
}
float4 GetBase(float2 uv) { return GetBase(GetInputConfig(uv)); }
float GetMetallic(InputConfig config)
{
    return UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Metallic) * GetMask(config).r;
}
float GetOcclusion(InputConfig config)
{
    return lerp(1, GetMask(config).g, UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Occlusion));
}
float GetSmoothness(InputConfig config)
{
    float smoothness = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Smoothness) * GetMask(config).a;
    if (config.useDetail)
    {
        float detail = GetDetail(config).b * UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DetailSmoothness);
        smoothness = lerp(smoothness, detail < 0 ? 0 : 1, abs(detail) * GetMask(config).b);
    }
    return smoothness;
}
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl"
float3 DecodeNormal(float4 sample, float scale)
{
    return normalize(UnpackNormalScale(sample, scale));
}
float3 GetNormalTS(InputConfig config)
{
    float3 normal = DecodeNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_BaseMap, config.baseUV),
        UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _NormalScale));
    if (config.useDetail)
    {
        float scale = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DetailNormalScale) * GetMask(config).b;
        float3 detail = DecodeNormal(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailMap, config.detailUV), scale);
        normal = BlendNormalRNM(normal, detail);
    }
    return normal;
}
float3 GetEmission(float2 uv)
{
#if defined(CUSTOM_UNLIT)
    return GetBase(uv).rgb;
#else
    return SAMPLE_TEXTURE2D(_EmissionMap, sampler_BaseMap, uv).rgb *
        UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _EmissionColor).rgb;
#endif
}
#endif
