// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
// 光の計算です（第2回と同じ。原文と同じく、ワイヤーフレームの線と geometry のプログラムは外しました）。
// 頂点のプログラムで、高さの画像の分だけ頂点を動かします。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

// 色のパスは法線マップを使うので、テッセレーションでも接線を運びます。
#define TESSELLATION_TANGENT 1

#include "MyLightingInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl"

struct InterpolatorsVertex
{
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
    float3 normal : TEXCOORD1;
    float4 tangent : TEXCOORD2;
    float3 worldPos : TEXCOORD3;
};

#define Interpolators InterpolatorsVertex

InterpolatorsVertex MyVertexProgram(VertexData v)
{
    InterpolatorsVertex i;
    // タイリングとずらす量を、頂点を動かす前に掛けます。高さの画像も、色と同じ場所を読むようにするためです（原文と同じ）。
    i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    DisplaceVertex(v.vertex, v.normal, i.uv);
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.positionCS = TransformWorldToHClip(i.worldPos);
    i.normal = TransformObjectToWorldNormal(v.normal);
    i.tangent = float4(TransformObjectToWorldDir(v.tangent.xyz), v.tangent.w);
    return i;
}

float3 CreateBinormal(float3 normal, float3 tangent, float binormalSign)
{
    return cross(normal, tangent) * (binormalSign * GetOddNegativeScale());
}

// 頂点を動かしても、頂点の法線は元の向きのままです。でこぼこの陰影は、高さの画像に合わせて作った法線マップで付けます（原文と同じ）。
float3 GetWorldNormal(Interpolators i)
{
    float3 normal = normalize(i.normal);
    float3 tangentSpaceNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, i.uv), _BumpScale));
    float3 binormal = CreateBinormal(normal, i.tangent.xyz, i.tangent.w);
    return normalize(tangentSpaceNormal.x * i.tangent.xyz + tangentSpaceNormal.y * binormal + tangentSpaceNormal.z * normal);
}

half3 AdditionalLightsColor(BRDFData brdfData, InputData inputData)
{
    half3 color = half3(0, 0, 0);
    #if defined(_ADDITIONAL_LIGHTS)
        uint pixelLightCount = GetAdditionalLightsCount();
        #if USE_CLUSTER_LIGHT_LOOP
            [loop] for (uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++)
            {
                Light light = GetAdditionalLight(lightIndex, inputData.positionWS, inputData.shadowMask);
                color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
            }
        #endif
        LIGHT_LOOP_BEGIN(pixelLightCount)
            Light light = GetAdditionalLight(lightIndex, inputData.positionWS, inputData.shadowMask);
            color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
        LIGHT_LOOP_END
    #endif
    return color;
}

half3 IndirectLight(BRDFData brdfData, InputData inputData)
{
    half3 diffuse = inputData.bakedGI * brdfData.diffuse;
    float3 reflectionDir = reflect(-inputData.viewDirectionWS, inputData.normalWS);
    half3 reflection = GlossyEnvironmentReflection(reflectionDir, inputData.positionWS, brdfData.perceptualRoughness, 1,
        inputData.normalizedScreenSpaceUV);
    half fresnelTerm = Pow4(1 - saturate(dot(inputData.normalWS, inputData.viewDirectionWS)));
    return diffuse + reflection * EnvironmentBRDFSpecular(brdfData, fresnelTerm);
}

struct MySurface
{
    BRDFData brdf;
    InputData input;
    half smoothness;
};

MySurface GetMySurface(Interpolators i)
{
    SurfaceData surface = (SurfaceData)0;
    surface.albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * _Tint.rgb;
    surface.metallic = _Metallic;
    surface.smoothness = _Smoothness;
    surface.occlusion = 1;
    surface.alpha = 1;

    MySurface s;
    s.smoothness = surface.smoothness;
    InitializeBRDFData(surface, s.brdf);
    s.input = (InputData)0;
    s.input.positionWS = i.worldPos;
    s.input.positionCS = i.positionCS;
    s.input.normalWS = GetWorldNormal(i);
    s.input.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPos);
    s.input.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
    s.input.shadowMask = half4(1, 1, 1, 1);
    s.input.bakedGI = SampleSH(s.input.normalWS);
    return s;
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    MySurface s = GetMySurface(i);
    Light mainLight = GetMainLight(TransformWorldToShadowCoord(s.input.positionWS), s.input.positionWS, s.input.shadowMask);
    half3 color = LightingPhysicallyBased(s.brdf, mainLight, s.input.normalWS, s.input.viewDirectionWS)
        + AdditionalLightsColor(s.brdf, s.input) + IndirectLight(s.brdf, s.input);
    color = MixFog(color, ComputeFogFactor(TransformWorldToHClip(s.input.positionWS).z));
    return half4(color, 1);
}

GBufferFragOutput MyGBufferFragmentProgram(Interpolators i)
{
    MySurface s = GetMySurface(i);
    return PackGBuffersBRDFData(s.brdf, s.input, s.smoothness, IndirectLight(s.brdf, s.input), 1);
}

#endif
