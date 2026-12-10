// Adapted from Jasper Flick, Catlike Coding Rendering 13. Code license: MIT-0.
// 画像とマテリアルの値をまとめたファイルです。光を計算するパス、影を描くパス、深さだけを書くパスの全部が読みます。
// キーワードで使わない画像があっても、UnityPerMaterial の中身は変えません（SRP Batcher のため。URP の LitInput.hlsl と同じ）。
#if !defined(MY_INPUT_INCLUDED)
#define MY_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);
TEXTURE2D(_MetallicMap);
SAMPLER(sampler_MetallicMap);
TEXTURE2D(_EmissionMap);
SAMPLER(sampler_EmissionMap);
TEXTURE2D(_OcclusionMap);
SAMPLER(sampler_OcclusionMap);
TEXTURE2D(_DetailMask);
SAMPLER(sampler_DetailMask);
TEXTURE2D(_DetailTex);
SAMPLER(sampler_DetailTex);
TEXTURE2D(_DetailNormalMap);
SAMPLER(sampler_DetailNormalMap);

CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    float4 _DetailTex_ST;
    half4 _EmissionColor;
    half _BumpScale;
    half _DetailBumpScale;
    half _Metallic;
    half _Smoothness;
    half _OcclusionStrength;
    // 第11回で足した値：これより α が小さい所を切り抜きます。
    half _Cutoff;
CBUFFER_END

// 不透明さ（α）：色の A と、色の画像の A を掛けます。
// なめらかさを色の画像の A から読むとき（_SMOOTHNESS_ALBEDO）は、A はなめらかさなので α には使いません。
float GetAlpha(float2 uv)
{
    float alpha = _Tint.a;
    #if !defined(_SMOOTHNESS_ALBEDO)
        alpha *= SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv).a;
    #endif
    return alpha;
}

#endif
