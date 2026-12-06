#ifndef CUSTOM_OTHER_SHADOWS_INCLUDED
#define CUSTOM_OTHER_SHADOWS_INCLUDED
TEXTURE2D_SHADOW(_OtherShadowAtlas);
SAMPLER_CMP(sampler_OtherShadowAtlas);
float4x4 _OtherShadowMatrices[16];
float4 _OtherShadowTiles[16];
float4 _OtherShadowAtlasSize;

static const float3 pointShadowPlanes[6] = {
    float3(-1, 0, 0), float3(1, 0, 0),
    float3(0, -1, 0), float3(0, 1, 0),
    float3(0, 0, -1), float3(0, 0, 1)
};

float CompareOtherShadow(float2 uv, float depth, float3 bounds)
{
    uv = clamp(uv, bounds.xy, bounds.xy + bounds.z);
    return SAMPLE_TEXTURE2D_SHADOW(_OtherShadowAtlas, sampler_OtherShadowAtlas, float3(uv, depth));
}

float FilterOtherShadow(float3 position, float3 bounds)
{
    float4 size = _OtherShadowAtlasSize.xxyy;
    if (_OtherShadowAtlasSize.z < 0.5) return CompareOtherShadow(position.xy, position.z, bounds);
    if (_OtherShadowAtlasSize.z < 1.5)
    {
        real weights[4]; real2 positions[4];
        SampleShadow_ComputeSamples_Tent_3x3(size, position.xy, weights, positions);
        float result = 0;
        for (int i = 0; i < 4; i++) result += weights[i] * CompareOtherShadow(positions[i], position.z, bounds);
        return result;
    }
    if (_OtherShadowAtlasSize.z < 2.5)
    {
        real weights[9]; real2 positions[9];
        SampleShadow_ComputeSamples_Tent_5x5(size, position.xy, weights, positions);
        float result = 0;
        for (int i = 0; i < 9; i++) result += weights[i] * CompareOtherShadow(positions[i], position.z, bounds);
        return result;
    }
    real weights[16]; real2 positions[16];
    SampleShadow_ComputeSamples_Tent_7x7(size, position.xy, weights, positions);
    float result = 0;
    for (int i = 0; i < 16; i++) result += weights[i] * CompareOtherShadow(positions[i], position.z, bounds);
    return result;
}

float LocalShadowFade(float3 positionWS)
{
    float fade = CameraShadowFade(positionWS);
    if (_CascadeCount == 0) return fade;
    for (int i = 0; i < _CascadeCount; i++)
    {
        float3 offset = positionWS - _CascadeCullingSpheres[i].xyz;
        float distanceSquared = dot(offset, offset);
        if (distanceSquared < _CascadeCullingSpheres[i].w)
        {
            if (i == _CascadeCount - 1)
                fade *= saturate((1 - distanceSquared * _CascadeData[i].x) * _ShadowDistanceFade.z);
            return fade;
        }
    }
    return 0;
}

float OtherShadow(float4 lightData, float3 positionWS, float3 normalWS, float3 surfaceToLight,
    float3 spotPlane, float4 mask, float fade)
{
    #if defined(_RECEIVE_SHADOWS_OFF)
        return 1;
    #endif
    int channel = (int)lightData.w;
    float baked = channel >= 0 && channel < 4 ? mask[channel] : 1;
    if (lightData.x <= 0 || fade <= 0) return lerp(1, baked, abs(lightData.x));

    int tile = (int)lightData.y;
    float3 plane = spotPlane;
    if (lightData.z > 0.5)
    {
        int face = (int)CubeMapFaceID(-surfaceToLight);
        tile += face;
        plane = pointShadowPlanes[face];
    }
    float4 bounds = _OtherShadowTiles[tile];
    float distanceToLightPlane = dot(surfaceToLight, plane);
    float3 shifted = positionWS + normalWS * (distanceToLightPlane * bounds.w);
    float4 projected = mul(_OtherShadowMatrices[tile], float4(shifted, 1));
    float realtime = projected.w > 0 ? FilterOtherShadow(projected.xyz / projected.w, bounds.xyz) : 1;
    return MixShadows(baked, realtime, fade, lightData.x);
}
#endif
