// Adapted from Jasper Flick, Catlike Coding Rendering 5. Code license: MIT-0.
// 同じファイルを2回 #include しても、中身は1回だけ読み込まれます（インクルードガード）。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);

CBUFFER_START(UnityPerMaterial)
    half4 _Tint;
    float4 _MainTex_ST;
    half _Metallic;
    half _Smoothness;
    float _LightDebug;
CBUFFER_END

struct VertexData
{
    float4 position : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct Interpolators
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float3 worldPosition : TEXCOORD2;
    // 頂点で計算した追加の光（拡散だけ）。三角形の中では混ぜて使います。
    half3 vertexLight : TEXCOORD3;
};

// 頂点ライト：追加の光を頂点ごとに1回だけ計算します。
half3 ComputeVertexLight(float3 positionWS, half3 normalWS)
{
    half3 color = half3(0, 0, 0);
    #if defined(_ADDITIONAL_LIGHTS_VERTEX)
        // URP アセットで Additional Lights を Per Vertex にしたときの、URP の関数です。
        color = VertexLighting(positionWS, normalWS);
    #elif defined(_LIGHTDEBUG_VERTEXONLY) && defined(_ADDITIONAL_LIGHTS) && !USE_CLUSTER_LIGHT_LOOP
        // Per Pixel の設定でも比べられるように、同じ光を頂点で計算します（VertexLighting と同じ式）。
        uint lightCount = GetAdditionalLightsCount();
        for (uint lightIndex = 0u; lightIndex < lightCount; ++lightIndex)
        {
            Light light = GetAdditionalLight(lightIndex, positionWS);
            color += LightingLambert(light.color * light.distanceAttenuation, light.direction, normalWS);
        }
    #endif
    return color;
}

Interpolators MyVertexProgram(VertexData v)
{
    Interpolators i;
    i.positionCS = TransformObjectToHClip(v.position.xyz);
    i.worldPosition = TransformObjectToWorld(v.position.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    i.vertexLight = ComputeVertexLight(i.worldPosition, normalize(i.normal));
    return i;
}

// 主ライト（一番明るい平行光）。_LIGHT_COOKIES のときはクッキーの模様も掛かります。
half3 MainLightColor(BRDFData brdfData, InputData inputData)
{
    Light mainLight = GetMainLight(float4(0, 0, 0, 0), inputData.positionWS, half4(1, 1, 1, 1));
    return LightingPhysicallyBased(brdfData, mainLight, inputData.normalWS, inputData.viewDirectionWS);
}

// 追加のピクセルライト（点光源・スポットライト）を、1つのパスの中で順に足します。
half3 AdditionalLightsColor(BRDFData brdfData, InputData inputData)
{
    half3 color = half3(0, 0, 0);
    #if defined(_ADDITIONAL_LIGHTS)
        uint pixelLightCount = GetAdditionalLightsCount();
        #if USE_CLUSTER_LIGHT_LOOP
            // Forward+ では、主ライト以外の平行光が先頭に並びます。
            [loop] for (uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++)
            {
                Light light = GetAdditionalLight(lightIndex, inputData.positionWS, half4(1, 1, 1, 1));
                color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
            }
        #endif
        // Forward では物ごとの光の一覧、Forward+ では画面の区画ごとの光の一覧をたどります。
        LIGHT_LOOP_BEGIN(pixelLightCount)
            Light light = GetAdditionalLight(lightIndex, inputData.positionWS, half4(1, 1, 1, 1));
            color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
        LIGHT_LOOP_END
    #endif
    return color;
}

// 球面調和（SH）：空と地面から届く、向きによって変わる弱い光です。
half3 IndirectColor(BRDFData brdfData, InputData inputData)
{
    return SampleSH(inputData.normalWS) * brdfData.diffuse;
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    float3 normal = normalize(i.normal);
    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * _Tint.rgb;

    SurfaceData surface = (SurfaceData)0;
    surface.albedo = albedo;
    surface.metallic = _Metallic;
    surface.smoothness = _Smoothness;
    surface.occlusion = 1;
    surface.alpha = 1;
    BRDFData brdfData;
    InitializeBRDFData(surface, brdfData);

    // LIGHT_LOOP_BEGIN は inputData という名前の変数を使います（Forward+ の区画を画面の位置から探すため）。
    InputData inputData = (InputData)0;
    inputData.positionWS = i.worldPosition;
    inputData.normalWS = normal;
    inputData.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPosition);
    inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);

    half3 vertexColor = i.vertexLight * brdfData.diffuse;
    #if defined(_LIGHTDEBUG_MAINONLY)
        half3 color = MainLightColor(brdfData, inputData);
    #elif defined(_LIGHTDEBUG_ADDITIONALONLY)
        half3 color = AdditionalLightsColor(brdfData, inputData);
    #elif defined(_LIGHTDEBUG_VERTEXONLY)
        half3 color = vertexColor;
    #elif defined(_LIGHTDEBUG_INDIRECTSH)
        half3 color = IndirectColor(brdfData, inputData);
    #else
        half3 color = MainLightColor(brdfData, inputData) + AdditionalLightsColor(brdfData, inputData)
            + vertexColor + IndirectColor(brdfData, inputData);
    #endif
    return half4(color, 1);
}

#endif
