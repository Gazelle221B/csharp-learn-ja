// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
// 影を落とすパス（ShadowCaster）、深さだけを書くパス（DepthOnly）、深さと法線を書くパス（DepthNormals）です。
// 形は変えないので、影と深さは位置だけで決まります（原文も、影のパスは特別なことをしません）。
// 深さと法線のパスは、色のパスと同じく、3つの向きの法線マップを混ぜた法線を書きます。
#if !defined(MY_TRIPLANAR_SHADOWS_INCLUDED)
#define MY_TRIPLANAR_SHADOWS_INCLUDED

#include "MyTriplanarMapping.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"

float3 _LightDirection;
float3 _LightPosition;

struct ShadowVertexData
{
    float4 vertex : POSITION;
    float3 normal : NORMAL;
};

struct ShadowInterpolators
{
    float4 positionCS : SV_POSITION;
};

ShadowInterpolators MyShadowVertexProgram(ShadowVertexData v)
{
    float3 positionWS = TransformObjectToWorld(v.vertex.xyz);
    float3 normalWS = TransformObjectToWorldNormal(v.normal);
    #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
        float3 lightDirection = normalize(_LightPosition - positionWS);
    #else
        float3 lightDirection = _LightDirection;
    #endif
    ShadowInterpolators i;
    // URP の影の押し込み（Depth Bias と Normal Bias）を掛けます（第3回と同じ）。
    i.positionCS = ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirection)));
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return 0;
}

ShadowInterpolators MyDepthVertexProgram(ShadowVertexData v)
{
    ShadowInterpolators i;
    i.positionCS = TransformObjectToHClip(v.vertex.xyz);
    return i;
}

half MyDepthOnlyFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return i.positionCS.z;
}

struct DepthNormalsInterpolators
{
    float4 positionCS : SV_POSITION;
    float3 normal : TEXCOORD0;
    float3 worldPos : TEXCOORD1;
};

DepthNormalsInterpolators MyDepthNormalsVertexProgram(ShadowVertexData v)
{
    DepthNormalsInterpolators i;
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.positionCS = TransformWorldToHClip(i.worldPos);
    i.normal = TransformObjectToWorldNormal(v.normal);
    return i;
}

half4 MyDepthNormalsFragmentProgram(DepthNormalsInterpolators i) : SV_TARGET
{
    float3 normal = GetTriplanarSurface(i.worldPos, normalize(i.normal)).normal;
    #if defined(_GBUFFER_NORMALS_OCT)
        float2 octNormal = PackNormalOctQuadEncode(normal) * 0.5 + 0.5;
        return half4(PackFloat2To888(saturate(octNormal)), 0);
    #else
        return half4(NormalizeNormalPerPixel(normal), 0);
    #endif
}

#endif
