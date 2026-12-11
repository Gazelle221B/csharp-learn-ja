// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
// 影を落とす側のパス（ShadowCaster）、深さだけを書くパス（DepthOnly）、深さと法線を書くパス（DepthNormals）です。
// 第3回：変位は面の形そのものを変えるので、この3つのパスも、色のパスと同じテッセレーションと変位を通します。
// そうしないと、影は平らな面の形のまま落ち、深さの画像も平らな面のままになります。
#if !defined(MY_SHADOWS_INCLUDED)
#define MY_SHADOWS_INCLUDED

#include "MyLightingInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"

float3 _LightDirection;
float3 _LightPosition;

struct ShadowInterpolators
{
    float4 positionCS : SV_POSITION;
};

// 動かした後の、世界の位置と法線です。
void DisplacedWorld(VertexData v, out float3 positionWS, out float3 normalWS)
{
    float2 uv = TRANSFORM_TEX(v.uv, _MainTex);
    DisplaceVertex(v.vertex, v.normal, uv);
    positionWS = TransformObjectToWorld(v.vertex.xyz);
    normalWS = TransformObjectToWorldNormal(v.normal);
}

ShadowInterpolators MyShadowVertexProgram(VertexData v)
{
    float3 positionWS, normalWS;
    DisplacedWorld(v, positionWS, normalWS);
    #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
        float3 lightDirection = normalize(_LightPosition - positionWS);
    #else
        float3 lightDirection = _LightDirection;
    #endif
    ShadowInterpolators i;
    // 動かした後の位置に、URP の影の押し込み（Depth Bias と Normal Bias）を掛けます。
    i.positionCS = ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirection)));
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return 0;
}

ShadowInterpolators MyDepthVertexProgram(VertexData v)
{
    float3 positionWS, normalWS;
    DisplacedWorld(v, positionWS, normalWS);
    ShadowInterpolators i;
    i.positionCS = TransformWorldToHClip(positionWS);
    return i;
}

half MyDepthOnlyFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return i.positionCS.z;
}

#if defined(TESSELLATION_TANGENT)
// DepthNormals は、色のパスと同じく法線マップを重ねた法線を書きます。
struct DepthNormalsInterpolators
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float4 tangent : TEXCOORD2;
};

DepthNormalsInterpolators MyDepthNormalsVertexProgram(VertexData v)
{
    DepthNormalsInterpolators i;
    i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    DisplaceVertex(v.vertex, v.normal, i.uv);
    i.positionCS = TransformObjectToHClip(v.vertex.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    i.tangent = float4(TransformObjectToWorldDir(v.tangent.xyz), v.tangent.w);
    return i;
}

half4 MyDepthNormalsFragmentProgram(DepthNormalsInterpolators i) : SV_TARGET
{
    float3 normal = normalize(i.normal);
    float3 tangentSpaceNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, i.uv), _BumpScale));
    float3 binormal = cross(normal, i.tangent.xyz) * (i.tangent.w * GetOddNegativeScale());
    normal = normalize(tangentSpaceNormal.x * i.tangent.xyz + tangentSpaceNormal.y * binormal + tangentSpaceNormal.z * normal);
    #if defined(_GBUFFER_NORMALS_OCT)
        float2 octNormal = PackNormalOctQuadEncode(normal) * 0.5 + 0.5;
        return half4(PackFloat2To888(saturate(octNormal)), 0);
    #else
        return half4(NormalizeNormalPerPixel(normal), 0);
    #endif
}
#endif

#endif
