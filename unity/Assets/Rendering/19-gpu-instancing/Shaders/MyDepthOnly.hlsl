// Adapted from Jasper Flick, Catlike Coding Rendering 19. Code license: MIT-0.
// 深さだけを書くパス（DepthOnly）です。URP は、画面の深さの画像（深度テクスチャ）が要るとき、
// 不透明な物（RenderQueue 2500 以下）だけをこのパスで先に描きます。Cutout はここでも同じように切り抜きます。
#if !defined(MY_DEPTH_ONLY_INCLUDED)
#define MY_DEPTH_ONLY_INCLUDED

#include "MyInput.hlsl"

struct DepthVertexData
{
    UNITY_VERTEX_INPUT_INSTANCE_ID
    float4 position : POSITION;
    float2 uv : TEXCOORD0;
};

struct DepthInterpolators
{
    UNITY_VERTEX_INPUT_INSTANCE_ID
    float4 positionCS : SV_POSITION;
    #if defined(_RENDERING_CUTOUT)
        float2 uv : TEXCOORD0;
    #endif
};

DepthInterpolators MyDepthOnlyVertexProgram(DepthVertexData v)
{
    DepthInterpolators i;
    UNITY_SETUP_INSTANCE_ID(v);
    UNITY_TRANSFER_INSTANCE_ID(v, i);
    i.positionCS = TransformObjectToHClip(v.position.xyz);
    #if defined(_RENDERING_CUTOUT)
        i.uv = TransformMainUV(v.uv);
    #endif
    return i;
}

// URP の DepthOnlyPass.hlsl と同じく、ColorMask R で深さを R にも書きます。
half MyDepthOnlyFragmentProgram(DepthInterpolators i) : SV_TARGET
{
    UNITY_SETUP_INSTANCE_ID(i);
    MyLODCrossFade(i.positionCS);
    #if defined(_RENDERING_CUTOUT)
        clip(GetAlpha(i.uv) - INPUT_PROP(_Cutoff));
    #endif
    return i.positionCS.z;
}

#endif
