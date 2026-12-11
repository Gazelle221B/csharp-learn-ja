// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
// 光の計算です。光の足し方は第3回の MyLighting.hlsl と同じで、面の性質を UV の画像の代わりに GetTriplanarSurface から受け取ります。
// 原文は自作の My Lighting（Built-in の UNITY_BRDF_PBS）でした。ここでは URP の光の関数で光を足します。
#if !defined(MY_TRIPLANAR_LIGHTING_INCLUDED)
#define MY_TRIPLANAR_LIGHTING_INCLUDED

#include "MyTriplanarMapping.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl"

// UV も接線も使いません。位置と法線だけを受け取ります。
struct VertexData
{
    float4 vertex : POSITION;
    float3 normal : NORMAL;
};

struct Interpolators
{
    float4 positionCS : SV_POSITION;
    float3 normal : TEXCOORD0;
    float3 worldPos : TEXCOORD1;
};

Interpolators MyVertexProgram(VertexData v)
{
    Interpolators i;
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.positionCS = TransformWorldToHClip(i.worldPos);
    i.normal = TransformObjectToWorldNormal(v.normal);
    return i;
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
        // LIGHT_LOOP_BEGIN は、inputData という名前の変数を読みます。
        LIGHT_LOOP_BEGIN(pixelLightCount)
            Light light = GetAdditionalLight(lightIndex, inputData.positionWS, inputData.shadowMask);
            color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
        LIGHT_LOOP_END
    #endif
    return color;
}

// まわりからの光（環境光と映り込み）です。くぼみの暗さ（occlusion）は、この光にだけ掛けます。
half3 IndirectLight(BRDFData brdfData, InputData inputData, half occlusion)
{
    half3 diffuse = inputData.bakedGI * brdfData.diffuse;
    float3 reflectionDir = reflect(-inputData.viewDirectionWS, inputData.normalWS);
    half3 reflection = GlossyEnvironmentReflection(reflectionDir, inputData.positionWS, brdfData.perceptualRoughness, 1,
        inputData.normalizedScreenSpaceUV);
    half fresnelTerm = Pow4(1 - saturate(dot(inputData.normalWS, inputData.viewDirectionWS)));
    return (diffuse + reflection * EnvironmentBRDFSpecular(brdfData, fresnelTerm)) * occlusion;
}

struct MySurface
{
    BRDFData brdf;
    InputData input;
    half smoothness, occlusion;
    TriplanarSurface triplanar;
};

MySurface GetMySurface(Interpolators i)
{
    // 頂点の間で混ざった法線は短くなるので、長さを 1 にそろえてから、向きの判定と重みに使います。
    float3 normalWS = normalize(i.normal);
    TriplanarSurface t = GetTriplanarSurface(i.worldPos, normalWS);

    SurfaceData surface = (SurfaceData)0;
    surface.albedo = t.albedo;
    surface.metallic = t.metallic;
    surface.smoothness = t.smoothness;
    surface.occlusion = t.occlusion;
    surface.alpha = 1;

    MySurface s;
    s.triplanar = t;
    s.smoothness = surface.smoothness;
    s.occlusion = surface.occlusion;
    InitializeBRDFData(surface, s.brdf);
    s.input = (InputData)0;
    s.input.positionWS = i.worldPos;
    s.input.positionCS = i.positionCS;
    s.input.normalWS = t.normal;
    s.input.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPos);
    s.input.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
    s.input.shadowMask = half4(1, 1, 1, 1);
    s.input.bakedGI = SampleSH(s.input.normalWS);
    return s;
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    MySurface s = GetMySurface(i);
    #if defined(_DEBUG_WEIGHTS)
        // 3つの重みを、そのまま色にします（X の重みは赤、Y は緑、Z は青）。
        return half4(s.triplanar.weights, 1);
    #elif defined(_DEBUG_ALBEDO)
        // 光を当てずに、混ぜた模様の色だけを見せます。
        return half4(s.triplanar.albedo, 1);
    #endif
    Light mainLight = GetMainLight(TransformWorldToShadowCoord(s.input.positionWS), s.input.positionWS, s.input.shadowMask);
    // LightingPhysicallyBased は、光の色と、距離と影による弱まりを中で掛けます。
    half3 color = LightingPhysicallyBased(s.brdf, mainLight, s.input.normalWS, s.input.viewDirectionWS)
        + AdditionalLightsColor(s.brdf, s.input) + IndirectLight(s.brdf, s.input, s.occlusion);
    color = MixFog(color, ComputeFogFactor(TransformWorldToHClip(s.input.positionWS).z));
    return half4(color, 1);
}

GBufferFragOutput MyGBufferFragmentProgram(Interpolators i)
{
    MySurface s = GetMySurface(i);
    return PackGBuffersBRDFData(s.brdf, s.input, s.smoothness, IndirectLight(s.brdf, s.input, s.occlusion), s.occlusion);
}

#endif
