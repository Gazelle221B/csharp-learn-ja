// Adapted from Jasper Flick, Catlike Coding Rendering 20. Code license: MIT-0.
// Meta パス（第16回と同じ）：光を焼くとき、Unity が「この面は何色で、自分で光っているか」を聞きに来るためのパスです。
// 画面には描きません。ライトマップの上の場所（UV2）に面を広げて、色と発光を答えます。
// ここで答えた色で、跳ね返った光が色づきます（赤い壁の近くの床が赤っぽくなる、など）。
#if !defined(MY_LIGHTMAPPING_INCLUDED)
#define MY_LIGHTMAPPING_INCLUDED

#include "MyInput.hlsl"
// UnityMetaInput（色と発光の入れ物）、UnityMetaVertexPosition、UnityMetaFragment が入っています。
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/MetaInput.hlsl"

struct MetaVertexData
{
    float4 position : POSITION;
    float2 uv : TEXCOORD0;
    // 焼いた光用の UV（UV2）です。
    float2 uv1 : TEXCOORD1;
    // リアルタイム GI 用の UV（UV3）です。リアルタイム GI を計算するとき、Unity はこちらに広げた面で色を聞きます。
    float2 uv2 : TEXCOORD2;
};

struct MetaInterpolators
{
    float4 positionCS : SV_POSITION;
    float4 uv : TEXCOORD0;
};

MetaInterpolators MyLightmappingVertexProgram(MetaVertexData v)
{
    MetaInterpolators i;
    // 頂点の位置を、ライトマップの上の場所に置き換えます。3D の形ではなく、平らに広げた UV2 の形で描かれます。
    i.positionCS = UnityMetaVertexPosition(v.position.xyz, v.uv1, v.uv2);
    // 光を焼くパスはインスタンシングを使わないので、マテリアルの値をそのまま読みます。
    i.uv.xy = TransformMainUV(v.uv);
    i.uv.zw = TransformDetailUV(v.uv);
    return i;
}

half4 MyLightmappingFragmentProgram(MetaInterpolators i) : SV_TARGET
{
    SurfaceData surface = (SurfaceData)0;
    surface.albedo = GetAlbedo(i.uv);
    surface.metallic = GetMetallic(i.uv);
    surface.smoothness = GetSmoothness(i.uv);
    surface.alpha = 1;
    BRDFData brdf;
    InitializeBRDFData(surface, brdf);

    UnityMetaInput meta = (UnityMetaInput)0;
    // 光を跳ね返す色です。ざらざらの金属はつやの色も少し散らすので、つやの色を粗さの半分だけ足します（URP の Lit と同じ式）。
    meta.Albedo = brdf.diffuse + brdf.specular * brdf.roughness * 0.5;
    // 自分で光る色です。マテリアルの Global Illumination が Baked のときだけ、焼いた光に入ります。
    meta.Emission = GetEmission(i.uv);
    // Unity が「色を答えて」と「発光を答えて」のどちらを聞いているかで、返す値を選びます。
    return UnityMetaFragment(meta);
}

#endif
