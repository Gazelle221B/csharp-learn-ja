// Adapted from Jasper Flick, Catlike Coding Rendering 10. Code license: MIT-0.
// 画像とマテリアルの値をまとめたファイルです。光を計算するパスと影を描くパスの両方が読みます。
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
// この回で足す画像：くぼみの暗さ（遮蔽）の画像と、細部を付ける場所を決める画像です。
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
CBUFFER_END

#endif
