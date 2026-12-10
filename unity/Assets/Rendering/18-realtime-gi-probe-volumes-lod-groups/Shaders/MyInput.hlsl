// Adapted from Jasper Flick, Catlike Coding Rendering 18. Code license: MIT-0.
// 画像とマテリアルの値をまとめたファイルです。光を計算するパス、影を描くパス、深さだけを書くパス、
// 焼き込みに色を渡すパス（Meta）の全部が読みます。
// キーワードで使わない画像があっても、UnityPerMaterial の中身は変えません（SRP Batcher のため。URP の LitInput.hlsl と同じ）。
#if !defined(MY_INPUT_INCLUDED)
#define MY_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

// 第3回と同じ、細部の色の 0.5 を「変えない」にする倍率です（Gamma は 2、Linear は約 4.59479）。
#ifndef unity_ColorSpaceDouble
    #if defined(UNITY_COLORSPACE_GAMMA)
        #define unity_ColorSpaceDouble half4(2.0, 2.0, 2.0, 2.0)
    #else
        #define unity_ColorSpaceDouble half4(4.59479380, 4.59479380, 4.59479380, 2.0)
    #endif
#endif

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

// ---- 材質を読む関数 -------------------------------------------------------------------------------
// 第15回までは MyLighting.hlsl にあった関数です。焼き込みに色を渡す Meta パスも同じ色を使うので、ここへ移しました。
// uv の xy は元の画像、zw は細部の画像の UV です。

// 金属度：画像があれば R を読み、なければスライダーの値です。
float GetMetallic(float4 uv)
{
    #if defined(_METALLIC_MAP)
        return SAMPLE_TEXTURE2D(_MetallicMap, sampler_MetallicMap, uv.xy).r;
    #else
        return _Metallic;
    #endif
}

// なめらかさ：読み元（Albedo の A か、金属度の画像の A）に、スライダーの値を掛けます。
float GetSmoothness(float4 uv)
{
    float smoothness = 1;
    #if defined(_SMOOTHNESS_ALBEDO)
        smoothness = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv.xy).a;
    #elif defined(_SMOOTHNESS_METALLIC) && defined(_METALLIC_MAP)
        smoothness = SAMPLE_TEXTURE2D(_MetallicMap, sampler_MetallicMap, uv.xy).a;
    #endif
    return smoothness * _Smoothness;
}

// 発光：光が当たらなくても出る色です。画像があれば画像の色 × 発光の色、なければ発光の色だけです。
half3 GetEmission(float4 uv)
{
    #if defined(_EMISSION_MAP)
        return SAMPLE_TEXTURE2D(_EmissionMap, sampler_EmissionMap, uv.xy).rgb * _EmissionColor.rgb;
    #else
        return _EmissionColor.rgb;
    #endif
}

// 遮蔽：くぼみの奥ほど小さい値です。強さ 0 なら 1（暗くしない）、1 なら画像の G そのままです。
float GetOcclusion(float4 uv)
{
    #if defined(_OCCLUSION_MAP)
        return lerp(1, SAMPLE_TEXTURE2D(_OcclusionMap, sampler_OcclusionMap, uv.xy).g, _OcclusionStrength);
    #else
        return 1;
    #endif
}

// 細部マスク：A が 1 の場所は細部をそのまま付け、0 の場所は細部を付けません。
float GetDetailMask(float4 uv)
{
    #if defined(_DETAIL_MASK)
        return SAMPLE_TEXTURE2D(_DetailMask, sampler_DetailMask, uv.xy).a;
    #else
        return 1;
    #endif
}

half3 GetAlbedo(float4 uv)
{
    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv.xy).rgb * _Tint.rgb;
    #if defined(_DETAIL_ALBEDO_MAP)
        half3 details = SAMPLE_TEXTURE2D(_DetailTex, sampler_DetailTex, uv.zw).rgb * unity_ColorSpaceDouble.rgb;
        albedo = lerp(albedo, albedo * details, GetDetailMask(uv));
    #endif
    return albedo;
}

// 4 × 4 の Bayer 行列です。0〜15 の番号を、近い番号ができるだけ離れるように並べてあります。
// α 以下の番号の画素だけを残すと、残る画素は 16 個のうち約 α × 16 個になり、しかも散らばります。
static const float bayer4x4[16] =
{
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
};

// 画素の位置から、0〜1 のしきい値を読みます。4 画素ごとに同じ並びをくり返します。
float DitherThreshold(float2 pixel)
{
    uint2 p = uint2(pixel) % 4;
    return (bayer4x4[p.y * 4 + p.x] + 0.5) / 16;
}

// LOD を切り替えている間（LOD_FADE_CROSSFADE）だけ、2つの LOD を点の間引きで混ぜます。
// unity_LODFade.x は、混ぜている2つの LOD の片方では正、もう片方では負の数です（大きさは 0〜1）。
// URP の LODFadeCrossFade と同じく、正なら「しきい値が x より小さい点」を、負なら「しきい値が |x| より大きい点」を残します。
void MyLODCrossFade(float4 positionCS)
{
    #if defined(LOD_FADE_CROSSFADE)
        float threshold = DitherThreshold(positionCS.xy);
        float fade = unity_LODFade.x;
        clip(fade - (fade >= 0 ? threshold : -threshold));
    #endif
}

#endif
