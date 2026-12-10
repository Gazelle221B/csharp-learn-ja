// Adapted from Jasper Flick, Catlike Coding Rendering 8. Code license: MIT-0.
// 第7回の MyLighting.hlsl（複数の光・法線マップ・影）に、周りの景色の映り込み（反射）を足したものです。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "MyInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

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
    float2 uv : TEXCOORD0;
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
    i.uv = TRANSFORM_TEX(v.uv, _MainTex);
    return i;
}

float3 WorldNormal(Interpolators i)
{
    // 法線マップから、接線空間の法線を読みます（第6回の NormalMap モード）。
    float3 tangentNormal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, i.uv), _BumpScale));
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
    // 画素の位置を、主ライトの影の画像の上の位置（と光からの深さ）に直します。
    // カスケードがあるときは、カメラからの距離に合った段の画像を選びます。
    float4 shadowCoord = TransformWorldToShadowCoord(inputData.positionWS);
    // 影の画像より奥にある画素は shadowAttenuation が 0 になり、光が届きません。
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
        // _ADDITIONAL_LIGHT_SHADOWS が有効なら、GetAdditionalLight が影の画像のまとめ（アトラス）を読んで
        // shadowAttenuation を入れてくれます。
        LIGHT_LOOP_BEGIN(pixelLightCount)
            Light light = GetAdditionalLight(lightIndex, inputData.positionWS, half4(1, 1, 1, 1));
            color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
        LIGHT_LOOP_END
    #endif
    return color;
}

// ボックス投影：反射の向きを、プローブの箱の壁に当たるところまで伸ばし、
// プローブの中心からその点を見た向きに直します。部屋の中の位置によって、映る場所が変わります。
float3 MyBoxProjection(float3 direction, float3 position, float4 cubemapPosition, float4 boxMin, float4 boxMax)
{
    // w が 0 より大きいときだけ、そのプローブで Box Projection がオンです。
    if (cubemapPosition.w > 0)
    {
        // 各軸で、進む向きの側の壁までの距離を、向きの成分で割ります（何倍進むと壁に当たるか）。
        float3 bounds = (direction > 0 ? boxMax.xyz : boxMin.xyz) - position;
        // 成分が 0 の軸は、その軸の壁には当たらないので大きな数にします。
        float3 factors = abs(direction) > 1e-5 ? bounds / direction : 1e5;
        // 一番先に当たる壁までの倍率です。
        float scalar = min(min(factors.x, factors.y), factors.z);
        direction = direction * scalar + (position - cubemapPosition.xyz);
    }
    return direction;
}

// 周りの景色の映り込みです。見る向きを法線で折り返した向きで、キューブマップを読みます。
half3 MyReflection(InputData inputData, half perceptualRoughness)
{
    float3 reflectionDir = reflect(-inputData.viewDirectionWS, inputData.normalWS);
    #if defined(_REFLECTIONS_MANUAL)
        // 自分で書いた読み方：1つ目のプローブ（unity_SpecCube0）だけを読みます。
        float3 sampleDir = MyBoxProjection(reflectionDir, inputData.positionWS,
            unity_SpecCube0_ProbePosition, unity_SpecCube0_BoxMin, unity_SpecCube0_BoxMax);
        // 粗いほど、前もってぼかした段（ミップマップ）を読みます。0〜6 段です。
        half mip = PerceptualRoughnessToMipmapLevel(perceptualRoughness);
        half4 encoded = SAMPLE_TEXTURECUBE_LOD(unity_SpecCube0, samplerunity_SpecCube0, sampleDir, mip);
        // HDR の画像は、明るさを詰めて保存されています。unity_SpecCube0_HDR の値で元の明るさに戻します。
        return DecodeHDREnvironment(encoded, unity_SpecCube0_HDR);
    #elif defined(_REFLECTIONS_URP)
        // URP の関数：ボックス投影、2つのプローブの混ぜ合わせ、Forward+ のプローブのまとめ画像（アトラス）まで、
        // URP アセットの設定に合わせて読み分けます。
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
    // 面をかすめるように見るほど（N と V の内積が 0 に近いほど）、映り込みが強くなります（フレネル）。
    half fresnelTerm = Pow4(1 - saturate(dot(inputData.normalWS, inputData.viewDirectionWS)));
    return diffuse + reflection * EnvironmentBRDFSpecular(brdfData, fresnelTerm);
}

half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    float3 normal = WorldNormal(i);
    half3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * _Tint.rgb;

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
        + IndirectLight(brdfData, inputData);
    return half4(color, 1);
}

#endif
