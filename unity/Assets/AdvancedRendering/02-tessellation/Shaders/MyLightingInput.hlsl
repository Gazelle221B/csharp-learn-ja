// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 2 (Tessellation). Code license: MIT-0.
// 画像とマテリアルの値、頂点と画素がやり取りする入れ物（構造体）をまとめたファイルです（第1回と同じ。テッセレーションの値を足しました）。
// 原文の「Splitting My Lighting」と同じく、光の計算（MyLighting.hlsl）から分けておきます。
// こうすると、ワイヤーフレームのファイルが「入れ物を読む → 色の関数を差し替える → 光の計算を読む」の順に組み立てられます。
#if !defined(MY_LIGHTING_INPUT_INCLUDED)
#define MY_LIGHTING_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);

// マテリアルの値です。名前は SRP Batcher が探す UnityPerMaterial にします。
// どのパスも、どちらのシェーダーも、同じ中身にします（SRP Batcher は、パスごとに中身が違うと使えません）。
CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    half _BumpScale;
    half _Metallic;
    half _Smoothness;
    // ワイヤーフレームの線の色・なめらかさ・太さです。太さとなめらかさは「画面の画素いくつ分か」で数えます。
    half4 _WireframeColor;
    half _WireframeSmoothing;
    half _WireframeThickness;
    // 第2回で足した値：Uniform のときの分け方の係数（1〜64）と、Edge のときの「1本の辺を画面で何画素にしたいか」です。
    float _TessellationUniform;
    float _TessellationEdgeLength;
CBUFFER_END

// メッシュから頂点のプログラムへ渡る値です。
struct VertexData
{
    float4 vertex : POSITION;
    float3 normal : NORMAL;
    // xyz は U が増える向き（接線）、w は従法線の向きを決める +1 か −1 です。
    float4 tangent : TANGENT;
    float2 uv : TEXCOORD0;
};

// 頂点のプログラムが出す値です。geometry のプログラムがあるときは、まずそこへ渡ります。
struct InterpolatorsVertex
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float4 tangent : TEXCOORD2;
    float3 worldPos : TEXCOORD3;
};

// 画素のプログラムが受け取る値です。並びは InterpolatorsVertex と同じで、
// geometry のプログラムが足す値（CUSTOM_GEOMETRY_INTERPOLATORS）があれば、その後ろに続きます。
struct Interpolators
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float4 tangent : TEXCOORD2;
    float3 worldPos : TEXCOORD3;
    #if defined(CUSTOM_GEOMETRY_INTERPOLATORS)
        CUSTOM_GEOMETRY_INTERPOLATORS
    #endif
};

// 面の色（Albedo）：画像の色 × Tint です。
half3 GetAlbedo(Interpolators i)
{
    return SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * _Tint.rgb;
}

// 画面のとなりの画素との差（ddx・ddy）から、三角形の平らな法線を作ります。
// ddx は「右どなりの画素では、値がどれだけ違うか」、ddy は「下（または上）どなりの画素では」です。
// 同じ三角形の上の2つの差は、どちらも三角形の面に沿った向きなので、外積が面に垂直な向き（法線）になります。
float3 GetFlatNormal(float3 worldPos)
{
    float3 dpdx = ddx(worldPos);
    float3 dpdy = ddy(worldPos);
    float3 normal = normalize(cross(dpdy, dpdx));
    // 画面の画像へ描くとき、URP は上下を逆さにして描くことがあります。そのときは ddy の向きが逆になり、
    // 外積の向きも裏返ります。見えている面はカメラの方を向いているので、カメラの側を向くようにそろえます。
    return dot(normal, GetWorldSpaceNormalizeViewDir(worldPos)) < 0 ? -normal : normal;
}

#endif
