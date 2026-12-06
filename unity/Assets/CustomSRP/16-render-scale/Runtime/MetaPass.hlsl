#ifndef CUSTOM_SRP_META_PASS_INCLUDED
#define CUSTOM_SRP_META_PASS_INCLUDED
CBUFFER_START(UnityMetaPass)
    bool4 unity_MetaVertexControl;
    bool4 unity_MetaFragmentControl;
    int unity_VisualizationMode;
CBUFFER_END
float unity_OneOverOutputBoost;
float unity_MaxOutputValue;
float unity_UseLinearSpace;
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
struct MetaAttributes
{
    float3 positionOS : POSITION;
    float2 uv : TEXCOORD0;
    float2 lightmapUV : TEXCOORD1;
    float2 dynamicLightmapUV : TEXCOORD2;
};
struct MetaVaryings
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float2 detailUV : TEXCOORD1;
};
MetaVaryings MetaVertex(MetaAttributes input)
{
    MetaVaryings output;
    if (unity_MetaVertexControl.x)
        input.positionOS.xy = input.lightmapUV * unity_LightmapST.xy + unity_LightmapST.zw;
    if (unity_MetaVertexControl.y)
        input.positionOS.xy = input.dynamicLightmapUV * unity_DynamicLightmapST.xy + unity_DynamicLightmapST.zw;
    input.positionOS.z = input.positionOS.z > 0.0 ? FLT_MIN : 0.0;
    output.positionCS = mul(unity_MatrixVP, float4(input.positionOS, 1));
    float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
    output.uv = input.uv * st.xy + st.zw;
    output.detailUV = TransformDetailUV(input.uv);
    return output;
}
float4 MetaFragment(MetaVaryings input) : SV_TARGET
{
    float3 result = 0;
    if (unity_MetaFragmentControl.x)
    {
        InputConfig config = GetInputConfig(input.uv, input.detailUV);
        float3 color = GetBase(config).rgb;
#if defined(CUSTOM_UNLIT)
        result = color * 0.96 + 0.02;
#else
        float metallic = GetMetallic(config);
        float smoothness = GetSmoothness(config);
        float3 diffuse = color * (0.96 * (1.0 - metallic));
        float3 specular = lerp(0.04.xxx, color, metallic);
        float roughness = (1.0 - smoothness) * (1.0 - smoothness);
        result = diffuse + specular * roughness * 0.5;
#endif
        result = min(PositivePow(result, saturate(unity_OneOverOutputBoost)), unity_MaxOutputValue);
    }
    if (unity_MetaFragmentControl.y)
    {
        result = GetEmission(input.uv);
        if (unity_UseLinearSpace < 0.5) result = Gamma20ToLinear(result);
    }
    return float4(result, 1);
}
#endif
