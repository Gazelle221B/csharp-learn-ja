// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
// 第8回の MyLighting.hlsl（複数の光・法線マップ・影・映り込み）に、
// 場所ごとの金属度となめらかさ、自分で光る色（発光）、第6回の細部の画像を足したものです。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "MyInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

// 第3回と同じ、細部の色の 0.5 を「変えない」にする倍率です（Gamma は 2、Linear は約 4.59479）。
#ifndef unity_ColorSpaceDouble
    #if defined(UNITY_COLORSPACE_GAMMA)
        #define unity_ColorSpaceDouble half4(2.0, 2.0, 2.0, 2.0)
    #else
        #define unity_ColorSpaceDouble half4(4.59479380, 4.59479380, 4.59479380, 2.0)
    #endif
#endif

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

// 従法線 B = (N × T) × tangent.w × 負の拡大縮小の符号（第6回と同じ）。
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

// 金属度：画像があれば R を読み、なければスライダーの値です。
float GetMetallic(Interpolators i)
{
    #if defined(_METALLIC_MAP)
        return SAMPLE_TEXTURE2D(_MetallicMap, sampler_MetallicMap, i.uv.xy).r;
    #else
        return _Metallic;
    #endif
}

// なめらかさ：読み元（Albedo の A か、金属度の画像の A）に、スライダーの値を掛けます。
// どちらも選ばないときは、スライダーの値だけです。
float GetSmoothness(Interpolators i)
{
    float smoothness = 1;
    #if defined(_SMOOTHNESS_ALBEDO)
        smoothness = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv.xy).a;
    #elif defined(_SMOOTHNESS_METALLIC) && defined(_METALLIC_MAP)
        smoothness = SAMPLE_TEXTURE2D(_MetallicMap, sampler_MetallicMap, i.uv.xy).a;
    #endif
    return smoothness * _Smoothness;
}

// 発光：光が当たらなくても出る色です。画像があれば画像の色 × 発光の色、なければ発光の色だけです。
half3 GetEmission(Interpolators i)
{
    #if defined(_EMISSION_MAP)
        return SAMPLE_TEXTURE2D(_EmissionMap, sampler_EmissionMap, i.uv.xy).rgb * _EmissionColor.rgb;
    #else
        return _EmissionColor.rgb;
    #endif
}

half3 GetAlbedo(Interpolators i)
{
    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv.xy).rgb * _Tint.rgb;
    // 細部の色の画像を重ねます（灰色 0.5 で「変えない」。第3回と同じ）。
    albedo *= SAMPLE_TEXTURE2D(_DetailTex, sampler_DetailTex, i.uv.zw).rgb * unity_ColorSpaceDouble.rgb;
    return albedo;
}

// 接線空間の法線（Z が面の外向き）です。主の法線と細部の法線を Whiteout で重ねます（第6回と同じ）。
float3 TangentSpaceNormal(float4 uv)
{
    // UnpackNormalScale は長さが1でない向きを返すので、重ねる前にそれぞれ normalize します。
    float3 mainNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, uv.xy), _BumpScale));
    float3 detailNormal = normalize(
        UnpackNormalScale(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailNormalMap, uv.zw), _DetailBumpScale));
    return normalize(float3(mainNormal.xy + detailNormal.xy, mainNormal.z * detailNormal.z));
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
    return normalize(tangentNormal.x * tangent + tangentNormal.y * binormal + tangentNormal.z * i.normal);
}

half3 MainLightColor(BRDFData brdfData, InputData inputData)
{
    // 画素の位置を、主ライトの影の画像の上の位置（と光からの深さ）に直します（第7回と同じ）。
    float4 shadowCoord = TransformWorldToShadowCoord(inputData.positionWS);
    // 3つ目の引数 shadowMask は前もって計算して保存した影の情報です。この回は使わないので 1 を渡します。
    Light mainLight = GetMainLight(shadowCoord, inputData.positionWS, half4(1, 1, 1, 1));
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

// ボックス投影（第8回と同じ）。
float3 MyBoxProjection(float3 direction, float3 position, float4 cubemapPosition, float4 boxMin, float4 boxMax)
{
    if (cubemapPosition.w > 0)
    {
        float3 bounds = (direction > 0 ? boxMax.xyz : boxMin.xyz) - position;
        float3 factors = abs(direction) > 1e-5 ? bounds / direction : 1e5;
        float scalar = min(min(factors.x, factors.y), factors.z);
        direction = direction * scalar + (position - cubemapPosition.xyz);
    }
    return direction;
}

// 周りの景色の映り込み（第8回と同じ）。
half3 MyReflection(InputData inputData, half perceptualRoughness)
{
    float3 reflectionDir = reflect(-inputData.viewDirectionWS, inputData.normalWS);
    #if defined(_REFLECTIONS_MANUAL)
        float3 sampleDir = MyBoxProjection(reflectionDir, inputData.positionWS,
            unity_SpecCube0_ProbePosition, unity_SpecCube0_BoxMin, unity_SpecCube0_BoxMax);
        half mip = PerceptualRoughnessToMipmapLevel(perceptualRoughness);
        half4 encoded = SAMPLE_TEXTURECUBE_LOD(unity_SpecCube0, samplerunity_SpecCube0, sampleDir, mip);
        return DecodeHDREnvironment(encoded, unity_SpecCube0_HDR);
    #elif defined(_REFLECTIONS_URP)
        return GlossyEnvironmentReflection(reflectionDir, inputData.positionWS, perceptualRoughness, 1,
            inputData.normalizedScreenSpaceUV);
    #else
        return half3(0, 0, 0);
    #endif
}

// 光源から直接来ない光（間接光）：球面調和の環境光と、景色の映り込みです。
half3 IndirectLight(BRDFData brdfData, InputData inputData)
{
    half3 diffuse = SampleSH(inputData.normalWS) * brdfData.diffuse;
    half3 reflection = MyReflection(inputData, brdfData.perceptualRoughness);
    half fresnelTerm = Pow4(1 - saturate(dot(inputData.normalWS, inputData.viewDirectionWS)));
    return diffuse + reflection * EnvironmentBRDFSpecular(brdfData, fresnelTerm);
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    SurfaceData surface = (SurfaceData)0;
    surface.albedo = GetAlbedo(i);
    // 画素ごとに金属度となめらかさを読みます。金属の筋とそうでない地を、1つのマテリアルで描けます。
    surface.metallic = GetMetallic(i);
    surface.smoothness = GetSmoothness(i);
    surface.occlusion = 1;
    surface.alpha = 1;
    BRDFData brdfData;
    InitializeBRDFData(surface, brdfData);

    InputData inputData = (InputData)0;
    inputData.positionWS = i.worldPosition;
    inputData.normalWS = WorldNormal(i);
    inputData.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPosition);
    inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);

    half3 color = MainLightColor(brdfData, inputData) + AdditionalLightsColor(brdfData, inputData)
        + IndirectLight(brdfData, inputData);
    // 発光は光の計算の後に足します。光がなくても、この色は残ります。
    color += GetEmission(i);
    return half4(color, 1);
}

#endif
