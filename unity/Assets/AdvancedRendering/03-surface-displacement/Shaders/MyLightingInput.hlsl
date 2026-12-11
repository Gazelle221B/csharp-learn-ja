// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
// 画像とマテリアルの値、メッシュから受け取る値をまとめたファイルです。
// 第3回：高さの画像（Rendering 第20回の _ParallaxMap）で、頂点を法線の向きに動かします（変位）。
// 色のパスだけでなく、影と深さのパスも同じ関数で動かすので、ここに置きます。
#if !defined(MY_LIGHTING_INPUT_INCLUDED)
#define MY_LIGHTING_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);
// 高さの画像です。G が 0 なら一番低い所、1 なら一番高い所、0.5 なら動かしません。
TEXTURE2D(_ParallaxMap);
SAMPLER(sampler_ParallaxMap);

CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    half _BumpScale;
    half _Metallic;
    half _Smoothness;
    float _TessellationUniform;
    float _TessellationEdgeLength;
    // 変位の強さ（高さ 0 と 1 の差、物の座標で）と、視界の外の三角形を捨てるときの余白の割合です。
    float _ParallaxStrength;
    float _TessellationCullingBias;
CBUFFER_END

// 原文と同じく、Rendering 第20回の「視差の強さ」の欄を、変位の強さとして読みます。
#define _DisplacementStrength _ParallaxStrength

// メッシュから受け取る値です。接線は、法線マップを使うパス（色のパスと DepthNormals）だけが受け取ります。
// 影と深さだけのパスは、テッセレーションで運ぶ値を減らします（原文の TESSELLATION_TANGENT と同じ考え方）。
struct VertexData
{
    float4 vertex : POSITION;
    float3 normal : NORMAL;
    #if defined(TESSELLATION_TANGENT)
        float4 tangent : TANGENT;
    #endif
    float2 uv : TEXCOORD0;
};

// 頂点を、高さの画像の分だけ法線の向きに動かします。uv はタイリングを掛けた後の UV です。
// 頂点のプログラムでは、となりの画素との差（ddx・ddy）がないので、画像を読む細かさ（ミップマップの段）を
// 自分で決めます。ここでは一番細かい段（0）を読みます（SAMPLE_TEXTURE2D_LOD。原文の tex2Dlod）。
void DisplaceVertex(inout float4 vertex, inout float3 normal, float2 uv)
{
    // テッセレーションで混ぜた法線は、長さが 1 とは限らないので、先にそろえます。
    normal = normalize(normal);
    float displacement = SAMPLE_TEXTURE2D_LOD(_ParallaxMap, sampler_ParallaxMap, uv, 0).g;
    // 0.5 を「動かさない」にして、それより高い所は外へ、低い所は内へ動かします。
    displacement = (displacement - 0.5) * _DisplacementStrength;
    vertex.xyz += normal * displacement;
}

#endif
