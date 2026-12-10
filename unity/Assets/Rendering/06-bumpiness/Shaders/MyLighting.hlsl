// Adapted from Jasper Flick, Catlike Coding Rendering 6. Code license: MIT-0.
// 第5回の MyLighting.hlsl（複数の光と球面調和）に、でこぼこの法線を足したものです。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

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
TEXTURE2D(_DetailTex);
SAMPLER(sampler_DetailTex);
TEXTURE2D(_DetailNormalMap);
SAMPLER(sampler_DetailNormalMap);
TEXTURE2D(_HeightMap);
SAMPLER(sampler_HeightMap);

CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    float4 _DetailTex_ST;
    float4 _HeightMap_TexelSize;
    half _BumpScale;
    half _DetailBumpScale;
    half _Metallic;
    half _Smoothness;
    float _BumpMode;
CBUFFER_END

struct VertexData
{
    float4 position : POSITION;
    float3 normal : NORMAL;
    // xyz は U が増える向き（接線）、w は従法線の向きを決める +1 か −1 です。
    float4 tangent : TANGENT;
    float2 uv : TEXCOORD0;
};

struct Interpolators
{
    float4 positionCS : SV_POSITION;
    // xy は元の画像、zw は細部の画像の UV です。
    float4 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    #if defined(BINORMAL_PER_FRAGMENT)
        float4 tangent : TEXCOORD2;
    #else
        float3 tangent : TEXCOORD2;
        float3 binormal : TEXCOORD3;
    #endif
    float3 worldPosition : TEXCOORD4;
};

// 従法線 B = (N × T) × tangent.w × 負の拡大縮小の符号。鏡に映したような物でも向きがそろいます。
float3 CreateBinormal(float3 normal, float3 tangent, float binormalSign)
{
    return cross(normal, tangent.xyz) * (binormalSign * GetOddNegativeScale());
}

Interpolators MyVertexProgram(VertexData v)
{
    Interpolators i;
    i.positionCS = TransformObjectToHClip(v.position.xyz);
    i.worldPosition = TransformObjectToWorld(v.position.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    #if defined(BINORMAL_PER_FRAGMENT)
        i.tangent = float4(TransformObjectToWorldDir(v.tangent.xyz), v.tangent.w);
    #else
        i.tangent = TransformObjectToWorldDir(v.tangent.xyz);
        i.binormal = CreateBinormal(i.normal, i.tangent, v.tangent.w);
    #endif
    i.uv.xy = TRANSFORM_TEX(v.uv, _MainTex);
    i.uv.zw = TRANSFORM_TEX(v.uv, _DetailTex);
    return i;
}

// 高さの画像から、中心差分で傾きを求めます。左右・上下に半画素ずつずらして読みます。
float3 HeightMapNormal(float2 uv)
{
    float2 du = float2(_HeightMap_TexelSize.x * 0.5, 0);
    float u1 = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, uv - du).r;
    float u2 = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, uv + du).r;
    float2 dv = float2(0, _HeightMap_TexelSize.y * 0.5);
    float v1 = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, uv - dv).r;
    float v2 = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, uv + dv).r;
    // 右上がりの斜面ほど、法線は左（−U）へ傾きます。Z は面から外向きです。
    return float3((u1 - u2) * _BumpScale, (v1 - v2) * _BumpScale, 1);
}

// 接線空間の法線（Z が面の外向き）を求めます。
float3 TangentSpaceNormal(float4 uv)
{
    #if defined(_BUMPMODE_HEIGHTMAP)
        return normalize(HeightMapNormal(uv.xy));
    #elif defined(_BUMPMODE_NORMALMAP)
        // UnpackNormalScale は、−1〜1 を 0〜1 に詰めた色を向きへ戻します（DXT5nm なら A と G から）。
        return normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, uv.xy), _BumpScale));
    #elif defined(_BUMPMODE_DETAILNORMAL)
        // UnpackNormalScale は z を求めた後で xy に強さを掛けるので、長さが1になりません。
        // 合成の前にそれぞれ normalize しておくと、強さ 0 の細部は (0, 0, 1) になり、主の法線だけが残ります。
        float3 mainNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, uv.xy), _BumpScale));
        float3 detailNormal = normalize(
            UnpackNormalScale(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailNormalMap, uv.zw), _DetailBumpScale));
        // Whiteout ブレンド：傾き (xy) は足し、Z は掛けます。急な斜面の上でも細部が消えません。
        return normalize(float3(mainNormal.xy + detailNormal.xy, mainNormal.z * detailNormal.z));
    #else
        return float3(0, 0, 1);
    #endif
}

float3 WorldNormal(Interpolators i)
{
    float3 tangentNormal = TangentSpaceNormal(i.uv);
    #if defined(BINORMAL_PER_FRAGMENT)
        float3 tangent = i.tangent.xyz;
        float3 binormal = CreateBinormal(i.normal, i.tangent.xyz, i.tangent.w);
    #else
        float3 tangent = i.tangent;
        float3 binormal = i.binormal;
    #endif
    // 接線空間 (T, B, N) からワールド空間へ。
    return normalize(tangentNormal.x * tangent + tangentNormal.y * binormal + tangentNormal.z * i.normal);
}

half3 MainLightColor(BRDFData brdfData, InputData inputData)
{
    Light mainLight = GetMainLight(float4(0, 0, 0, 0), inputData.positionWS, half4(1, 1, 1, 1));
    return LightingPhysicallyBased(brdfData, mainLight, inputData.normalWS, inputData.viewDirectionWS);
}

half3 AdditionalLightsColor(BRDFData brdfData, InputData inputData)
{
    half3 color = half3(0, 0, 0);
    #if defined(_ADDITIONAL_LIGHTS)
        uint pixelLightCount = GetAdditionalLightsCount();
        #if USE_CLUSTER_LIGHT_LOOP
            [loop] for (uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++)
            {
                Light light = GetAdditionalLight(lightIndex, inputData.positionWS, half4(1, 1, 1, 1));
                color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
            }
        #endif
        LIGHT_LOOP_BEGIN(pixelLightCount)
            Light light = GetAdditionalLight(lightIndex, inputData.positionWS, half4(1, 1, 1, 1));
            color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
        LIGHT_LOOP_END
    #endif
    return color;
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    float3 normal = WorldNormal(i);
    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv.xy).rgb * _Tint.rgb;
    #if defined(_BUMPMODE_DETAILNORMAL)
        // 細部の色の画像も重ねます（灰色 0.5 で「変えない」。第3回と同じ）。
        albedo *= SAMPLE_TEXTURE2D(_DetailTex, sampler_DetailTex, i.uv.zw).rgb * unity_ColorSpaceDouble.rgb;
    #endif

    SurfaceData surface = (SurfaceData)0;
    surface.albedo = albedo;
    surface.metallic = _Metallic;
    surface.smoothness = _Smoothness;
    surface.occlusion = 1;
    surface.alpha = 1;
    BRDFData brdfData;
    InitializeBRDFData(surface, brdfData);

    InputData inputData = (InputData)0;
    inputData.positionWS = i.worldPosition;
    inputData.normalWS = normal;
    inputData.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPosition);
    inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);

    half3 color = MainLightColor(brdfData, inputData) + AdditionalLightsColor(brdfData, inputData)
        + SampleSH(normal) * brdfData.diffuse;
    return half4(color, 1);
}

#endif
