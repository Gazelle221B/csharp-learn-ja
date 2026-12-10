// Adapted from Jasper Flick, Catlike Coding Rendering 8. Code license: MIT-0.
// 画像とマテリアルの値をまとめたファイルです。光を計算するパスと影を描くパスの両方が読みます。
// 2つのパスで UnityPerMaterial の中身をそろえると、SRP Batcher がまとめて描けます（URP の Lit も LitInput.hlsl を両方で読みます）。
#if !defined(MY_INPUT_INCLUDED)
#define MY_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);

CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    half _BumpScale;
    half _Metallic;
    half _Smoothness;
CBUFFER_END

#endif
