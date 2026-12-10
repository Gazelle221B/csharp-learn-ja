// Adapted from Jasper Flick, Catlike Coding Rendering 10. Code license: MIT-0.
// 第7回と同じ、影を落とす側のパス（ShadowCaster）です。光から見た深さだけを、影の画像（シャドウマップ）に書きます。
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
};

struct ShadowInterpolators
{
    float4 positionCS : SV_POSITION;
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
    // こうして、面が自分の影で縞模様になる「シャドウアクネ」を防ぎます。
    float4 positionCS = TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirection));
    // 光の手前の面からはみ出した頂点を、影の画像の手前の端に寄せます。
    i.positionCS = ApplyShadowClamping(positionCS);
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    // 色は使いません。深さだけが影の画像に残ります。
    return 0;
}

#endif
