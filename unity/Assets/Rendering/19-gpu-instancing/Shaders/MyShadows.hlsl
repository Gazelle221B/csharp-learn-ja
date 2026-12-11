// Adapted from Jasper Flick, Catlike Coding Rendering 19. Code license: MIT-0.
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
    // 影もインスタンシングでまとめて描きます。番号の受け取り方は、画面に描くパスと同じです。
    UNITY_VERTEX_INPUT_INSTANCE_ID
    float4 position : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct ShadowInterpolators
{
    UNITY_VERTEX_INPUT_INSTANCE_ID
    // 頂点では画面の位置、画素では「影の画像の何列・何行目か」（画素の真ん中なので x.5）が入ります。
    float4 positionCS : SV_POSITION;
    #if defined(SHADOWS_NEED_UV)
        float2 uv : TEXCOORD0;
    #endif
};

// Bayer 行列としきい値（DitherThreshold）は、LOD の切り替えでも使うので MyInput.hlsl へ移しました。

ShadowInterpolators MyShadowVertexProgram(ShadowVertexData v)
{
    ShadowInterpolators i;
    UNITY_SETUP_INSTANCE_ID(v);
    UNITY_TRANSFER_INSTANCE_ID(v, i);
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
        i.uv = TransformMainUV(v.uv);
    #endif
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    // 物ごとの α と LOD の割合を読むので、画素のプログラムでも番号を決めます。
    UNITY_SETUP_INSTANCE_ID(i);
    // LOD の切り替え中は、影も同じように間引きます（URP の ShadowCasterPass と同じ）。
    MyLODCrossFade(i.positionCS);
    #if defined(SHADOWS_SEMITRANSPARENT)
        // α がしきい値より小さい画素を捨てます。α 0.25 なら 16 画素のうち 4 画素だけが光をさえぎります。
        clip(GetAlpha(i.uv) - DitherThreshold(i.positionCS.xy));
    #elif defined(SHADOWS_CUTOUT)
        clip(GetAlpha(i.uv) - INPUT_PROP(_Cutoff));
    #endif
    return 0;
}

#endif
