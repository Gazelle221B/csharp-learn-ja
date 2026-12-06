#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
#include "ShaderInput.hlsl"
#include "LOD.hlsl"
float _ShadowPancaking;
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
    ClipLOD(input.positionCS.xy, unity_LODFade.x);
    float alpha = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).a *
        UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor).a;
    #if defined(_SHADOWS_CLIP)
        clip(alpha - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
    #elif defined(_SHADOWS_DITHER)
        clip(alpha - InterleavedGradientNoise(input.positionCS.xy, 0));
    #endif
}
