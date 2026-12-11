// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
// UV を使わずに、世界の位置から3つの向き（X・Y・Z）に模様を映し、面の向きで重みを付けて混ぜます。
// 色のパス・G バッファ・深さと法線のパスが、同じ関数 GetTriplanarSurface で面の性質を求めます。
#if !defined(MY_TRIPLANAR_MAPPING_INCLUDED)
#define MY_TRIPLANAR_MAPPING_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

// 6枚の画像を、1つの読み方（sampler_MOHSMap：MOHS マップに付けた、繰り返す・間を混ぜる読み方）で読みます。
// 重みを決めるのにいつも MOHS の高さを読むので、色を使わない表示（重みの色・深さと法線）でもこの読み方は消えません。
TEXTURE2D(_MainTex);
// MOHS：R が金属らしさ（Metallic）、G がくぼみの暗さ（Occlusion）、B が高さ（Height）、A がなめらかさ（Smoothness）です。
TEXTURE2D(_MOHSMap);
SAMPLER(sampler_MOHSMap);
TEXTURE2D(_NormalMap);
TEXTURE2D(_TopMainTex);
TEXTURE2D(_TopMOHSMap);
TEXTURE2D(_TopNormalMap);

CBUFFER_START(UnityPerMaterial)
    float _MapScale;
    float _BlendOffset;
    float _BlendExponent;
    float _BlendHeightStrength;
CBUFFER_END

// 3つの向きの UV です。x は X の向きから（YZ の面に）、y は Y の向きから（XZ の面に）、z は Z の向きから（XY の面に）映します。
struct TriplanarUV
{
    float2 x, y, z;
};

TriplanarUV GetTriplanarUV(float3 positionWS, float3 normalWS)
{
    TriplanarUV triUV;
    float3 p = positionWS * _MapScale;
    // YZ ではなく ZY にするのは、横に寝た模様を立てるためです。
    triUV.x = p.zy;
    triUV.y = p.xz;
    triUV.z = p.xy;
    // 反対側の面から見ると、模様が左右に裏返って見えます。U を逆にして、どの面でも裏返らないようにします。
    if (normalWS.x < 0)
    {
        triUV.x.x = -triUV.x.x;
    }
    if (normalWS.y < 0)
    {
        triUV.y.x = -triUV.y.x;
    }
    if (normalWS.z >= 0)
    {
        triUV.z.x = -triUV.z.x;
    }
    // 3つの向きの模様が、角で同じ並びにならないように、半分ずらします。
    triUV.x.y += 0.5;
    triUV.z.x += 0.5;
    return triUV;
}

// 面の向きから3つの重みを求めます。合計が 1 になるように割ります。
float3 GetTriplanarWeights(float3 normalWS, float heightX, float heightY, float heightZ)
{
    float3 triW = abs(normalWS);
    // 小さい重みを 0 にして、混ざる所を狭くします。
    triW = saturate(triW - _BlendOffset);
    // 高い所ほど重みを大きくします。
    triW *= lerp(1, float3(heightX, heightY, heightZ), _BlendHeightStrength);
    // 何乗かして、大きい重みと小さい重みの差を広げます。
    triW = pow(triW, _BlendExponent);
    return triW / (triW.x + triW.y + triW.z);
}

// 法線マップの向きと、面の向きを混ぜます（Whiteout）。xy は足し、z は掛けます。長さは最後に1回だけ 1 にします。
float3 BlendTriplanarNormal(float3 mappedNormal, float3 surfaceNormal)
{
    float3 n;
    n.xy = mappedNormal.xy + surfaceNormal.xy;
    n.z = mappedNormal.z * surfaceNormal.z;
    return n;
}

struct TriplanarSurface
{
    float3 albedo;
    float metallic, occlusion, smoothness;
    float3 normal;
    float3 weights;
};

float3 UnpackTriplanarNormal(float4 packedNormal)
{
    // UnpackNormal は長さが 1 とは限らない向きを返すので、混ぜる前にそろえます。
    return normalize(UnpackNormal(packedNormal));
}

TriplanarSurface GetTriplanarSurface(float3 positionWS, float3 normalWS)
{
    TriplanarUV triUV = GetTriplanarUV(positionWS, normalWS);

    float3 albedoX = SAMPLE_TEXTURE2D(_MainTex, sampler_MOHSMap, triUV.x).rgb;
    float3 albedoY = SAMPLE_TEXTURE2D(_MainTex, sampler_MOHSMap, triUV.y).rgb;
    float3 albedoZ = SAMPLE_TEXTURE2D(_MainTex, sampler_MOHSMap, triUV.z).rgb;

    float4 mohsX = SAMPLE_TEXTURE2D(_MOHSMap, sampler_MOHSMap, triUV.x);
    float4 mohsY = SAMPLE_TEXTURE2D(_MOHSMap, sampler_MOHSMap, triUV.y);
    float4 mohsZ = SAMPLE_TEXTURE2D(_MOHSMap, sampler_MOHSMap, triUV.z);

    float3 tangentNormalX = UnpackTriplanarNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_MOHSMap, triUV.x));
    float4 rawNormalY = SAMPLE_TEXTURE2D(_NormalMap, sampler_MOHSMap, triUV.y);
    float3 tangentNormalZ = UnpackTriplanarNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_MOHSMap, triUV.z));

    #if defined(_SEPARATE_TOP_MAPS)
        // 上を向いた面だけ、Y の向きの模様を「上の面の画像」に取り替えます。
        if (normalWS.y > 0)
        {
            albedoY = SAMPLE_TEXTURE2D(_TopMainTex, sampler_MOHSMap, triUV.y).rgb;
            mohsY = SAMPLE_TEXTURE2D(_TopMOHSMap, sampler_MOHSMap, triUV.y);
            rawNormalY = SAMPLE_TEXTURE2D(_TopNormalMap, sampler_MOHSMap, triUV.y);
        }
    #endif
    float3 tangentNormalY = UnpackTriplanarNormal(rawNormalY);

    // U を逆にした面では、法線マップの横の傾きも逆にします。
    if (normalWS.x < 0)
    {
        tangentNormalX.x = -tangentNormalX.x;
    }
    if (normalWS.y < 0)
    {
        tangentNormalY.x = -tangentNormalY.x;
    }
    if (normalWS.z >= 0)
    {
        tangentNormalZ.x = -tangentNormalZ.x;
    }

    // 面の向きを、それぞれの映す向きの並び（zyx・xzy・xyz）に並べ替えてから混ぜ、世界の並びへ戻します。
    float3 worldNormalX = BlendTriplanarNormal(tangentNormalX, normalWS.zyx).zyx;
    float3 worldNormalY = BlendTriplanarNormal(tangentNormalY, normalWS.xzy).xzy;
    float3 worldNormalZ = BlendTriplanarNormal(tangentNormalZ, normalWS);

    float3 triW = GetTriplanarWeights(normalWS, mohsX.z, mohsY.z, mohsZ.z);

    TriplanarSurface s;
    s.weights = triW;
    s.albedo = albedoX * triW.x + albedoY * triW.y + albedoZ * triW.z;
    float4 mohs = mohsX * triW.x + mohsY * triW.y + mohsZ * triW.z;
    s.metallic = mohs.x;
    s.occlusion = mohs.y;
    s.smoothness = mohs.a;
    s.normal = normalize(worldNormalX * triW.x + worldNormalY * triW.y + worldNormalZ * triW.z);
    return s;
}

#endif
