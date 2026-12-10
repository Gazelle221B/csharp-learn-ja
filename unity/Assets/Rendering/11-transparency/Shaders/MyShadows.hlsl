// Adapted from Jasper Flick, Catlike Coding Rendering 11. Code license: MIT-0.
// 第7回と同じ、影を落とす側のパス（ShadowCaster）です。光から見た深さだけを、影の画像（シャドウマップ）に書きます。
// この回では、Cutout のときに、見た目で切り抜いた穴を影でも切り抜きます。
#if !defined(MY_SHADOWS_INCLUDED)
#define MY_SHADOWS_INCLUDED

#include "MyInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"

// URP が影の画像を描く直前に入れてくれる値です。
// 平行光は _LightDirection（光へ向かう向き）、点光源とスポットライトは _LightPosition（光の位置）を使います。
float3 _LightDirection;
float3 _LightPosition;

struct ShadowVertexData
{
    float4 position : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct ShadowInterpolators
{
    float4 positionCS : SV_POSITION;
    #if defined(_RENDERING_CUTOUT)
        // 切り抜くときだけ、α を読むための UV を渡します。
        float2 uv : TEXCOORD0;
    #endif
};

ShadowInterpolators MyShadowVertexProgram(ShadowVertexData v)
{
    ShadowInterpolators i;
    float3 positionWS = TransformObjectToWorld(v.position.xyz);
    float3 normalWS = TransformObjectToWorldNormal(v.normal);
    #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
        // 点光源とスポットライトは、頂点ごとに光へ向かう向きが違います。
        float3 lightDirection = normalize(_LightPosition - positionWS);
    #else
        float3 lightDirection = _LightDirection;
    #endif
    // ApplyShadowBias は、頂点を光から遠ざけ（Depth Bias）、面の内側へ少し押し込みます（Normal Bias）。
    float4 positionCS = TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirection));
    i.positionCS = ApplyShadowClamping(positionCS);
    #if defined(_RENDERING_CUTOUT)
        i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    #endif
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    #if defined(_RENDERING_CUTOUT)
        // 見た目と同じ α と閾値で捨てます。捨てた画素は深さを書かないので、そこから光が通ります。
        clip(GetAlpha(i.uv) - _Cutoff);
    #endif
    return 0;
}

#endif
