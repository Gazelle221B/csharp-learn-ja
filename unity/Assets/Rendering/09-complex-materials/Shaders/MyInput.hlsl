// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
// 画像とマテリアルの値をまとめたファイルです。光を計算するパスと影を描くパスの両方が読みます。
// 2つのパスで UnityPerMaterial の中身をそろえると、SRP Batcher がまとめて描けます（第7回と同じ）。
#if !defined(MY_INPUT_INCLUDED)
#define MY_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);
// この回で足す画像：金属度（R）となめらかさ（A）の画像と、光る場所の画像です。
TEXTURE2D(_MetallicMap);
SAMPLER(sampler_MetallicMap);
TEXTURE2D(_EmissionMap);
SAMPLER(sampler_EmissionMap);
// 第6回の細部の画像です。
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
CBUFFER_END

#endif
