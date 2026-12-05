#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
CBUFFER_START(UnityPerDraw)
    float4x4 unity_ObjectToWorld;
    float4x4 unity_WorldToObject;
    float4 unity_LODFade;
    float4 unity_WorldTransformParams;
CBUFFER_END
float4x4 unity_MatrixVP;
float _ShadowPancaking;
#define UNITY_MATRIX_M unity_ObjectToWorld
#define UNITY_MATRIX_I_M unity_WorldToObject
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityInstancing.hlsl"
TEXTURE2D(_BaseMap);
SAMPLER(sampler_BaseMap);
UNITY_INSTANCING_BUFFER_START(UnityPerMaterial)
    UNITY_DEFINE_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DEFINE_INSTANCED_PROP(float4, _BaseMap_ST)
    UNITY_DEFINE_INSTANCED_PROP(float, _Cutoff)
    #if !defined(CUSTOM_UNLIT)
        UNITY_DEFINE_INSTANCED_PROP(float, _Metallic)
        UNITY_DEFINE_INSTANCED_PROP(float, _Smoothness)
    #endif
UNITY_INSTANCING_BUFFER_END(UnityPerMaterial)
struct ShadowAttributes {
    float3 positionOS : POSITION;
    float2 uv : TEXCOORD0;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};
struct ShadowVaryings {
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};
ShadowVaryings ShadowVertex(ShadowAttributes input)
{
    UNITY_SETUP_INSTANCE_ID(input);
    ShadowVaryings output;
    UNITY_TRANSFER_INSTANCE_ID(input, output);
    output.positionCS = mul(unity_MatrixVP, mul(UNITY_MATRIX_M, float4(input.positionOS, 1)));
    if (_ShadowPancaking > 0.5)
    {
        #if UNITY_REVERSED_Z
            output.positionCS.z = min(output.positionCS.z, output.positionCS.w * UNITY_NEAR_CLIP_VALUE);
        #else
            output.positionCS.z = max(output.positionCS.z, output.positionCS.w * UNITY_NEAR_CLIP_VALUE);
        #endif
    }
    float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
    output.uv = input.uv * st.xy + st.zw;
    return output;
}
void ShadowFragment(ShadowVaryings input)
{
    UNITY_SETUP_INSTANCE_ID(input);
    float alpha = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).a *
        UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor).a;
    #if defined(_SHADOWS_CLIP)
        clip(alpha - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
    #elif defined(_SHADOWS_DITHER)
        clip(alpha - InterleavedGradientNoise(input.positionCS.xy, 0));
    #endif
}
