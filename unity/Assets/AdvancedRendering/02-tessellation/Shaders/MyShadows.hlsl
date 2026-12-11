// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 2 (Tessellation). Code license: MIT-0.
// 影を落とす側のパス（ShadowCaster）と、深さだけを書くパス（DepthOnly）、深さと法線を書くパス（DepthNormals）です。
// geometry のプログラムは、頂点の位置を変えません。形は同じなので、この3つのパスには geometry を付けません。
// 第2回：深さの2つのパスは、色のパスと同じテッセレーションを通します（シェーダーの側で付けます）。
// 頂点のプログラムは、テッセレーションの domain のプログラムからも呼ばれるので、入力は色のパスと同じ VertexData にします。
#if !defined(MY_SHADOWS_INCLUDED)
#define MY_SHADOWS_INCLUDED

#include "MyLightingInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"

// URP が影の画像を描く直前に入れてくれる値です。
// 平行光は _LightDirection（光へ向かう向き）、点光源とスポットライトは _LightPosition（光の位置）を使います。
float3 _LightDirection;
float3 _LightPosition;

struct ShadowInterpolators
{
    float4 positionCS : SV_POSITION;
    float3 normal : TEXCOORD0;
    float3 worldPos : TEXCOORD1;
};

ShadowInterpolators MyShadowVertexProgram(VertexData v)
{
    ShadowInterpolators i;
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
        float3 lightDirection = normalize(_LightPosition - i.worldPos);
    #else
        float3 lightDirection = _LightDirection;
    #endif
    // ApplyShadowBias は、頂点を光から遠ざけ（Depth Bias）、面の内側へ少し押し込みます（Normal Bias）。
    i.positionCS = ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(i.worldPos, i.normal, lightDirection)));
    return i;
}

half4 MyShadowFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return 0;
}

ShadowInterpolators MyDepthVertexProgram(VertexData v)
{
    ShadowInterpolators i;
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    i.positionCS = TransformWorldToHClip(i.worldPos);
    return i;
}

// URP の DepthOnlyPass.hlsl と同じく、ColorMask R で深さを R にも書きます。
half MyDepthOnlyFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    return i.positionCS.z;
}

// 画面の法線の画像（SSAO などが読みます）に書く法線です。平らな陰影なら、ここでも ddx・ddy の平らな法線にします。
half4 MyDepthNormalsFragmentProgram(ShadowInterpolators i) : SV_TARGET
{
    #if defined(_FLAT_SHADING)
        float3 normal = GetFlatNormal(i.worldPos);
    #else
        float3 normal = normalize(i.normal);
    #endif
    #if defined(_GBUFFER_NORMALS_OCT)
        // URP の LitDepthNormalsPass.hlsl と同じ詰め方です（八面体の形に詰めて 0〜1 にします）。
        float2 octNormal = PackNormalOctQuadEncode(normal) * 0.5 + 0.5;
        return half4(PackFloat2To888(saturate(octNormal)), 0);
    #else
        return half4(NormalizeNormalPerPixel(normal), 0);
    #endif
}

#endif
