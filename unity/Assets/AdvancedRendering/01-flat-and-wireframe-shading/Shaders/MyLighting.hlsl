// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 1 (Flat and Wireframe Shading). Code license: MIT-0.
// 光の計算です。Rendering 第20回までの光の計算から、この回で使う所だけを残しました
// （主光源と影、ほかの光、環境光と映り込み、霧。ライトマップ・透明・視差などは外しています）。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "MyLightingInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
// G バッファへ書く関数（PackGBuffersBRDFData）と、書き出す先の構造体（GBufferFragOutput）です。
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl"

// 画素のプログラムが面の色を読む関数の名前です。このファイルより先に決めてあれば、そちらを使います（原文の ALBEDO_FUNCTION）。
#if !defined(ALBEDO_FUNCTION)
    #define ALBEDO_FUNCTION GetAlbedo
#endif

InterpolatorsVertex MyVertexProgram(VertexData v)
{
    InterpolatorsVertex i;
    i.worldPos = TransformObjectToWorld(v.vertex.xyz);
    i.positionCS = TransformWorldToHClip(i.worldPos);
    i.normal = TransformObjectToWorldNormal(v.normal);
    i.tangent = float4(TransformObjectToWorldDir(v.tangent.xyz), v.tangent.w);
    i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    return i;
}

// 従法線 B = (N × T) × tangent.w × 負の拡大縮小の符号（Rendering 第6回と同じ）。
float3 CreateBinormal(float3 normal, float3 tangent, float binormalSign)
{
    return cross(normal, tangent) * (binormalSign * GetOddNegativeScale());
}

// 画素の法線を決めます。_FLAT_SHADING なら ddx・ddy の平らな法線、そうでなければ頂点の法線を混ぜた向きです。
// geometry のプログラムがあるときは、頂点の法線がもう三角形の法線に置き換わっています。
// その上に法線マップの傾きを重ねます（画像がないときは平らな (0, 0, 1) なので、向きは変わりません）。
void InitializeFragmentNormal(inout Interpolators i)
{
    #if defined(_FLAT_SHADING)
        i.normal = GetFlatNormal(i.worldPos);
    #else
        i.normal = normalize(i.normal);
    #endif
    // UnpackNormalScale は長さが1でない向きを返すので、使う前に normalize します。
    float3 tangentSpaceNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, i.uv), _BumpScale));
    float3 binormal = CreateBinormal(i.normal, i.tangent.xyz, i.tangent.w);
    i.normal = normalize(tangentSpaceNormal.x * i.tangent.xyz + tangentSpaceNormal.y * binormal + tangentSpaceNormal.z * i.normal);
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

// 光源から直接来ない光：環境光（球面調和）と、URP の反射プローブの映り込みです。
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
    InitializeFragmentNormal(i);
    SurfaceData surface = (SurfaceData)0;
    surface.albedo = ALBEDO_FUNCTION(i);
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
    s.input.normalWS = i.normal;
    s.input.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPos);
    s.input.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
    // 焼いた影（影マスク）は使わないので、どの光も「さえぎられていない」(1) にします。
    s.input.shadowMask = half4(1, 1, 1, 1);
    s.input.bakedGI = SampleSH(i.normal);
    return s;
}

// Forward：1つの画素で光をすべて計算して色を出し、最後に霧と混ぜます。
half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    MySurface s = GetMySurface(i);
    Light mainLight = GetMainLight(TransformWorldToShadowCoord(s.input.positionWS), s.input.positionWS, s.input.shadowMask);
    half3 color = LightingPhysicallyBased(s.brdf, mainLight, s.input.normalWS, s.input.viewDirectionWS)
        + AdditionalLightsColor(s.brdf, s.input) + IndirectLight(s.brdf, s.input);
    color = MixFog(color, ComputeFogFactor(TransformWorldToHClip(s.input.positionWS).z));
    return half4(color, 1);
}

// Deferred：光は計算せず、光の計算に要る材料（面の色・法線など）を G バッファに書きます（Rendering 第13回と同じ）。
GBufferFragOutput MyGBufferFragmentProgram(Interpolators i)
{
    MySurface s = GetMySurface(i);
    return PackGBuffersBRDFData(s.brdf, s.input, s.smoothness, IndirectLight(s.brdf, s.input), 1);
}

#endif
