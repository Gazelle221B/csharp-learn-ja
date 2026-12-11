// Adapted from Jasper Flick, Catlike Coding Rendering 19. Code license: MIT-0.
// 第18回の光の計算を、GPU インスタンシング（同じ形・同じマテリアルの物を1回の描画でまとめて描く）に対応させます。
// 頂点と画素のプログラムが「今どの物を描いているか」（インスタンスの番号）を受け取り、物ごとの位置と値を読みます。
#if !defined(MY_LIGHTING_INCLUDED)
#define MY_LIGHTING_INCLUDED

#include "MyInput.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
// G バッファへ書く関数（PackGBuffersBRDFData）と、書き出す先の構造体（GBufferFragOutput）です。
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl"

struct VertexData
{
    // インスタンスの番号です。インスタンシングで描くときだけ、GPU が頂点ごとに入れてくれます（それ以外では何もない行になります）。
    UNITY_VERTEX_INPUT_INSTANCE_ID
    float4 position : POSITION;
    float3 normal : NORMAL;
    // xyz は U が増える向き（接線）、w は従法線の向きを決める +1 か −1 です。
    float4 tangent : TANGENT;
    float2 uv : TEXCOORD0;
    // ライトマップ用の UV（Unity の UV2）です。ライトマップの中で、この面が使う場所を指します。
    float2 lightmapUV : TEXCOORD1;
    // リアルタイム GI のライトマップ用の UV（Unity の UV3）です。
    float2 dynamicLightmapUV : TEXCOORD2;
};

struct Interpolators
{
    // 画素のプログラムでも物ごとの値（色など）を読むので、番号を画素まで渡します。
    UNITY_VERTEX_INPUT_INSTANCE_ID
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
    #if defined(LIGHTMAP_ON)
        // 縮尺と位置をかけた後の、ライトマップの画像の上の位置です。
        float2 lightmapUV : TEXCOORD5;
    #endif
    #if defined(DYNAMICLIGHTMAP_ON)
        float2 dynamicLightmapUV : TEXCOORD6;
    #endif
};

// 従法線 B = (N × T) × tangent.w × 負の拡大縮小の符号（第6回と同じ）。
float3 CreateBinormal(float3 normal, float3 tangent, float binormalSign)
{
    return cross(normal, tangent.xyz) * (binormalSign * GetOddNegativeScale());
}

Interpolators MyVertexProgram(VertexData v)
{
    Interpolators i;
    // 番号を決めます。これより後では、物の位置の行列（unity_ObjectToWorld）も、その物の行列に置き換わります。
    UNITY_SETUP_INSTANCE_ID(v);
    UNITY_TRANSFER_INSTANCE_ID(v, i);
    i.positionCS = TransformObjectToHClip(v.position.xyz);
    i.worldPosition = TransformObjectToWorld(v.position.xyz);
    i.normal = TransformObjectToWorldNormal(v.normal);
    #if defined(BINORMAL_PER_FRAGMENT)
        i.tangent = float4(TransformObjectToWorldDir(v.tangent.xyz), v.tangent.w);
    #else
        i.tangent = TransformObjectToWorldDir(v.tangent.xyz);
        i.binormal = CreateBinormal(i.normal, i.tangent, v.tangent.w);
    #endif
    i.uv.xy = TransformMainUV(v.uv);
    i.uv.zw = TransformDetailUV(v.uv);
    #if defined(LIGHTMAP_ON)
        // 物ごとに、1枚のライトマップのどこを使うかが違います。unity_LightmapST の xy が縮尺、zw がずらす量です。
        // URP の OUTPUT_LIGHTMAP_UV と同じ計算です。
        i.lightmapUV = v.lightmapUV * unity_LightmapST.xy + unity_LightmapST.zw;
    #endif
    #if defined(DYNAMICLIGHTMAP_ON)
        // リアルタイム GI のライトマップでの場所です。縮尺とずらす量は unity_DynamicLightmapST に入っています（URP の Lit と同じ）。
        i.dynamicLightmapUV = v.dynamicLightmapUV * unity_DynamicLightmapST.xy + unity_DynamicLightmapST.zw;
    #endif
    return i;
}

// 接線空間の法線（Z が面の外向き）です。画像がないときは平らな (0, 0, 1) です。
float3 TangentSpaceNormal(Interpolators i)
{
    float3 normal = float3(0, 0, 1);
    #if defined(_NORMAL_MAP)
        // UnpackNormalScale は長さが1でない向きを返すので、重ねる前に normalize します。
        normal = normalize(UnpackNormalScale(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, i.uv.xy), INPUT_PROP(_BumpScale)));
    #endif
    #if defined(_DETAIL_NORMAL_MAP)
        float3 detailNormal = normalize(
            UnpackNormalScale(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailNormalMap, i.uv.zw), INPUT_PROP(_DetailBumpScale)));
        detailNormal = lerp(float3(0, 0, 1), detailNormal, GetDetailMask(i.uv));
        // Whiteout ブレンド：傾き (xy) は足し、Z は掛けます（第6回と同じ）。
        normal = normalize(float3(normal.xy + detailNormal.xy, normal.z * detailNormal.z));
    #endif
    return normal;
}

float3 WorldNormal(Interpolators i)
{
    float3 tangentNormal = TangentSpaceNormal(i);
    #if defined(BINORMAL_PER_FRAGMENT)
        float3 tangent = i.tangent.xyz;
        float3 binormal = CreateBinormal(i.normal, i.tangent.xyz, i.tangent.w);
    #else
        float3 tangent = i.tangent;
        float3 binormal = i.binormal;
    #endif
    return normalize(tangentNormal.x * tangent + tangentNormal.y * binormal + tangentNormal.z * i.normal);
}

// 光源から直接来ない拡散の光です。
// ライトマップを持つ物（LIGHTMAP_ON）は、焼いた光の画像を読みます。持たない物は、球面調和を読みます。
// 球面調和は、ライトプローブがあればプローブの光、なければ環境光です（どちらを渡すかは Unity が物ごとに決めます）。
half3 BakedDiffuse(Interpolators i, float3 normalWS)
{
    // 焼いたライトマップとリアルタイム GI のライトマップは足し合わせます（URP の SAMPLE_GI と同じ分け方）。
    // SampleLightmap の 1 つ目が焼いた方、2 つ目がリアルタイム GI の方の UV です。使わない方には 0 を渡します。
    #if defined(LIGHTMAP_ON) && defined(DYNAMICLIGHTMAP_ON)
        return SampleLightmap(i.lightmapUV, i.dynamicLightmapUV, normalWS);
    #elif defined(DYNAMICLIGHTMAP_ON)
        return SampleLightmap(0, i.dynamicLightmapUV, normalWS);
    #elif defined(LIGHTMAP_ON)
        return SampleLightmap(i.lightmapUV, 0, normalWS);
    #else
        return SampleSH(normalWS);
    #endif
}

// 前もって計算しておいた影（影マスク）です。URP の CalculateShadowMask と同じ分け方です。
// ・Shadowmask で焼いた物（SHADOWS_SHADOWMASK と LIGHTMAP_ON）：ライトマップと同じ場所の影マスクの画像を読みます。
// ・ライトマップを持たない動く物：ライトプローブに焼いておいた「影かどうか」（unity_ProbesOcclusion）を使います。
// ・それ以外：影はないもの（1）とします。
half4 GetShadowMask(Interpolators i)
{
    #if defined(SHADOWS_SHADOWMASK) && defined(LIGHTMAP_ON)
        half4 mask = SAMPLE_SHADOWMASK(i.lightmapUV);
        return mask;
    #elif !defined(LIGHTMAP_ON)
        return unity_ProbesOcclusion;
    #else
        return half4(1, 1, 1, 1);
    #endif
}

Light MyMainLight(InputData inputData)
{
    // 画素の位置を、主ライトの影の画像の上の位置（と光からの深さ）に直します（第7回と同じ）。
    float4 shadowCoord = TransformWorldToShadowCoord(inputData.positionWS);
    // 3つ目の引数に影マスクを渡すと、URP が実行中の影と焼いた影を混ぜます（MixRealtimeAndBakedShadows）。
    // 影の距離（Shadow Distance）の内側は実行中の影、外側は焼いた影へ、だんだん切り替わります。
    return GetMainLight(shadowCoord, inputData.positionWS, inputData.shadowMask);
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

// 光源から直接来ない光（間接光）：焼いた光か球面調和（inputData.bakedGI）と、景色の映り込みです。
// 遮蔽はこの2つにだけ掛けます（第10回と同じ）。
half3 IndirectLight(BRDFData brdfData, InputData inputData, half occlusion)
{
    half3 diffuse = inputData.bakedGI * brdfData.diffuse;
    half3 reflection = MyReflection(inputData, brdfData.perceptualRoughness);
    half fresnelTerm = Pow4(1 - saturate(dot(inputData.normalWS, inputData.viewDirectionWS)));
    return (diffuse + reflection * EnvironmentBRDFSpecular(brdfData, fresnelTerm)) * occlusion;
}

// 面の情報をまとめた入れ物です。Forward のパスと G バッファのパスが、同じ計算で作ります。
struct MySurface
{
    BRDFData brdf;
    InputData input;
    half smoothness;
    half occlusion;
    float alpha;
};

MySurface GetMySurface(Interpolators i)
{
    MySurface s;
    // 画素のプログラムでも、まず番号を決めます。物ごとの色や、物ごとの LOD の割合（unity_LODFade）を読む前に要ります。
    UNITY_SETUP_INSTANCE_ID(i);
    // LOD の切り替え中なら、まず点を間引きます。Forward と G バッファの両方のパスがここを通ります。
    MyLODCrossFade(i.positionCS);
    s.alpha = GetAlpha(i.uv.xy);
    #if defined(_RENDERING_CUTOUT)
        clip(s.alpha - INPUT_PROP(_Cutoff));
    #endif

    SurfaceData surface = (SurfaceData)0;
    surface.albedo = GetAlbedo(i.uv);
    surface.metallic = GetMetallic(i.uv);
    surface.smoothness = GetSmoothness(i.uv);
    surface.occlusion = GetOcclusion(i.uv);
    surface.alpha = s.alpha;
    s.smoothness = surface.smoothness;
    s.occlusion = surface.occlusion;
    InitializeBRDFData(surface, s.brdf);
    #if defined(_RENDERING_TRANSPARENT)
        // 拡散の色にだけ先に α を掛け、反射の割合だけ後ろを多く隠します（第11回と同じ）。
        s.brdf.diffuse *= s.alpha;
        half oneMinusReflectivity = 1 - s.brdf.reflectivity;
        s.alpha = 1 - oneMinusReflectivity + s.alpha * oneMinusReflectivity;
    #endif

    s.input = (InputData)0;
    s.input.positionWS = i.worldPosition;
    s.input.positionCS = i.positionCS;
    s.input.normalWS = WorldNormal(i);
    s.input.viewDirectionWS = GetWorldSpaceNormalizeViewDir(i.worldPosition);
    s.input.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(i.positionCS);
    s.input.shadowMask = GetShadowMask(i);
    // 法線マップで曲げた後の法線で読みます。方向つきのライトマップなら、でこぼこの陰影が残ります。
    s.input.bakedGI = BakedDiffuse(i, s.input.normalWS);
    return s;
}

// 霧の式に入れる「カメラからの遠さ」です（第14回と同じ）。
float FogCoordinate(float3 positionWS)
{
    #if defined(_FOG_DISTANCE)
        float depth = distance(positionWS, GetCameraPositionWS());
    #else
        float depth = -TransformWorldToView(positionWS).z;
    #endif
    return max(depth - _ProjectionParams.y, 0);
}

half3 ApplyFog(half3 color, float3 positionWS)
{
    half fogFactor = ComputeFogFactorZ0ToFar(FogCoordinate(positionWS));
    return MixFog(color, fogFactor);
}

// Forward：1つの画素で、光をすべて計算して色を出し、最後に霧と混ぜます。
half4 MyFragmentProgram(Interpolators i) : SV_TARGET
{
    MySurface s = GetMySurface(i);
    Light mainLight = MyMainLight(s.input);
    // Subtractive で焼いた物（LIGHTMAP_ON と _MIXED_LIGHTING_SUBTRACTIVE）だけ、焼いた光から実行中の影の分を引きます。
    // それ以外のときは何もしません。
    MixRealtimeAndBakedGI(mainLight, s.input.normalWS, s.input.bakedGI);
    half3 color = LightingPhysicallyBased(s.brdf, mainLight, s.input.normalWS, s.input.viewDirectionWS)
        + AdditionalLightsColor(s.brdf, s.input) + IndirectLight(s.brdf, s.input, s.occlusion);
    color += GetEmission(i.uv);
    color = ApplyFog(color, s.input.positionWS);
    #if defined(_RENDERING_FADE) || defined(_RENDERING_TRANSPARENT)
        return half4(color, s.alpha);
    #else
        return half4(color, 1);
    #endif
}

// Deferred：光は計算せず、光の計算に要る材料だけを G バッファに書きます（第13回と同じ）。
// 焼いた光は「光源から直接来ない光」なので、GBuffer3 に書く間接光に入ります。
GBufferFragOutput MyGBufferFragmentProgram(Interpolators i)
{
    MySurface s = GetMySurface(i);
    // 主光源の光は後の光のパスで足しますが、Subtractive の引き算は、ここで間接光に入れておきます（URP の Lit と同じ）。
    Light mainLight = MyMainLight(s.input);
    MixRealtimeAndBakedGI(mainLight, s.input.normalWS, s.input.bakedGI);
    half3 indirect = IndirectLight(s.brdf, s.input, s.occlusion) + GetEmission(i.uv);
    return PackGBuffersBRDFData(s.brdf, s.input, s.smoothness, indirect, s.occlusion);
}

#endif
