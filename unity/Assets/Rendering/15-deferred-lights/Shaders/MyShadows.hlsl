// Adapted from Jasper Flick, Catlike Coding Rendering 15. Code license: MIT-0.
// 影を落とす側のパス（ShadowCaster）です。光から見た深さだけを、影の画像（シャドウマップ）に書きます。
// 第11回の切り抜きの影に、半分だけ光をさえぎる影（半透明の影）を足します。
// 影の画像は「さえぎる・さえぎらない」の2つしか覚えられないので、点を間引く割合で濃さを表します（ディザ）。
#if !defined(MY_SHADOWS_INCLUDED)
#define MY_SHADOWS_INCLUDED

#include "MyInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"

// Fade と Transparent の影は、_SEMITRANSPARENT_SHADOWS がオンならディザ、オフなら切り抜きです。
#if defined(_RENDERING_FADE) || defined(_RENDERING_TRANSPARENT)
    #if defined(_SEMITRANSPARENT_SHADOWS)
        #define SHADOWS_SEMITRANSPARENT
    #else
        #define SHADOWS_CUTOUT
    #endif
#elif defined(_RENDERING_CUTOUT)
    #define SHADOWS_CUTOUT
#endif

// α を読むときだけ UV を渡します。キーワードがどちらでも Fade と Transparent は α を読むので、描画モードだけで決まります。
#if defined(_RENDERING_CUTOUT) || defined(_RENDERING_FADE) || defined(_RENDERING_TRANSPARENT)
    #define SHADOWS_NEED_UV
#endif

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
    // 頂点では画面の位置、画素では「影の画像の何列・何行目か」（画素の真ん中なので x.5）が入ります。
    float4 positionCS : SV_POSITION;
    #if defined(SHADOWS_NEED_UV)
        float2 uv : TEXCOORD0;
    #endif
};

// 4 × 4 の Bayer 行列です。0〜15 の番号を、近い番号ができるだけ離れるように並べてあります。
// α 以下の番号の画素だけを残すと、残る画素は 16 個のうち約 α × 16 個になり、しかも散らばります。
static const float bayer4x4[16] =
{
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
};

// 画素の位置から、0〜1 のしきい値を読みます。4 画素ごとに同じ並びをくり返します。
float DitherThreshold(float2 pixel)
{
    uint2 p = uint2(pixel) % 4;
    return (bayer4x4[p.y * 4 + p.x] + 0.5) / 16;
}

ShadowInterpolators MyShadowVertexProgram(ShadowVertexData v)
{
    ShadowInterpolators i;
    float3 positionWS = TransformObjectToWorld(v.position.xyz);
    float3 normalWS = TransformObjectToWorldNormal(v.normal);
    #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
        float3 lightDirection = normalize(_LightPosition - positionWS);
    #else
        float3 lightDirection = _LightDirection;
    #endif
    // ApplyShadowBias は、頂点を光から遠ざけ（Depth Bias）、面の内側へ少し押し込みます（Normal Bias）。
    float4 positionCS = TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirection));
    i.positionCS = ApplyShadowClamping(positionCS);
    #if defined(SHADOWS_NEED_UV)
        i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    #endif
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    #if defined(SHADOWS_SEMITRANSPARENT)
        // α がしきい値より小さい画素を捨てます。α 0.25 なら 16 画素のうち 4 画素だけが光をさえぎります。
        clip(GetAlpha(i.uv) - DitherThreshold(i.positionCS.xy));
    #elif defined(SHADOWS_CUTOUT)
        clip(GetAlpha(i.uv) - _Cutoff);
    #endif
    return 0;
}

#endif
