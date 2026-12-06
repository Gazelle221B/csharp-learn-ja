#ifndef CUSTOM_DIRECTIONAL_SHADOWS_INCLUDED
#define CUSTOM_DIRECTIONAL_SHADOWS_INCLUDED
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl"
TEXTURE2D_SHADOW(_DirectionalShadowAtlas);
SAMPLER_CMP(sampler_DirectionalShadowAtlas);
float4x4 _DirectionalShadowMatrices[16];
float4 _DirectionalLightShadowData[4];
float4 _CascadeCullingSpheres[4];
float4 _CascadeData[4];
int _CascadeCount;
float4 _ShadowDistanceFade;
float4 _ShadowAtlasSize;
float4x4 unity_MatrixV;

float ShadowNoise(float2 pixel)
{
    return InterleavedGradientNoise(pixel, 0);
}

float CompareShadow(float3 position)
{
    return SAMPLE_TEXTURE2D_SHADOW(_DirectionalShadowAtlas, sampler_DirectionalShadowAtlas, position);
}

float FilterShadow(float3 position)
{
    float4 size = _ShadowAtlasSize.xxyy;
    if (_ShadowAtlasSize.z < 0.5) return CompareShadow(position);
    if (_ShadowAtlasSize.z < 1.5)
    {
        real weights[4]; real2 positions[4];
        SampleShadow_ComputeSamples_Tent_3x3(size, position.xy, weights, positions);
        float result = 0;
        for (int i = 0; i < 4; i++) result += weights[i] * CompareShadow(float3(positions[i], position.z));
        return result;
    }
    if (_ShadowAtlasSize.z < 2.5)
    {
        real weights[9]; real2 positions[9];
        SampleShadow_ComputeSamples_Tent_5x5(size, position.xy, weights, positions);
        float result = 0;
        for (int i = 0; i < 9; i++) result += weights[i] * CompareShadow(float3(positions[i], position.z));
        return result;
    }
    real weights[16]; real2 positions[16];
    SampleShadow_ComputeSamples_Tent_7x7(size, position.xy, weights, positions);
    float result = 0;
    for (int i = 0; i < 16; i++) result += weights[i] * CompareShadow(float3(positions[i], position.z));
    return result;
}

float CascadeShadow(float3 positionWS, float3 normalWS, int light, int cascade)
{
    float3 bias = normalWS * (_DirectionalLightShadowData[light].z * _CascadeData[cascade].y);
    int tile = (int)_DirectionalLightShadowData[light].y + cascade;
    float3 position = mul(_DirectionalShadowMatrices[tile], float4(positionWS + bias, 1)).xyz;
    return FilterShadow(position);
}

// Apply the same mixing rules to directional and local shadow mask channels.
float MixShadows(float baked, float realtime, float fade, float strength)
{
#if defined(_SHADOW_MASK_ALWAYS)
    return lerp(1, min(baked, lerp(1, realtime, fade)), strength);
#elif defined(_SHADOW_MASK_DISTANCE)
    return lerp(1, lerp(baked, realtime, fade), strength);
#else
    return lerp(1, realtime, strength * fade);
#endif
}

float CameraShadowFade(float3 positionWS)
{
    float depth = -mul(unity_MatrixV, float4(positionWS, 1)).z;
    return saturate((1 - depth * _ShadowDistanceFade.x) * _ShadowDistanceFade.y);
}

float DirectionalShadow(float3 positionWS, float3 normalWS, float2 pixel, int light, float4 mask)
{
    #if defined(_RECEIVE_SHADOWS_OFF)
        return 1;
    #endif
    float strength = _DirectionalLightShadowData[light].x;
    int channel = (int)_DirectionalLightShadowData[light].w;
    float baked = channel >= 0 && channel < 4 ? mask[channel] : 1;
    float fade = CameraShadowFade(positionWS);
    if (strength <= 0 || fade <= 0 || _CascadeCount == 0)
        return lerp(1, baked, abs(strength));
    int cascade = 0;
    float blend = 1;
    for (; cascade < _CascadeCount; cascade++)
    {
        float3 offset = positionWS - _CascadeCullingSpheres[cascade].xyz;
        float distanceSquared = dot(offset, offset);
        if (distanceSquared < _CascadeCullingSpheres[cascade].w)
        {
            blend = saturate((1 - distanceSquared * _CascadeData[cascade].x) * _ShadowDistanceFade.z);
            break;
        }
    }
    if (cascade == _CascadeCount) return lerp(1, baked, abs(strength));
    if (cascade == _CascadeCount - 1) fade *= blend;
    else if (_ShadowAtlasSize.w > 1.5 && blend < ShadowNoise(pixel)) cascade++;
    float shadow = CascadeShadow(positionWS, normalWS, light, cascade);
    if (_ShadowAtlasSize.w > 0.5 && _ShadowAtlasSize.w < 1.5 && blend < 1 && cascade < _CascadeCount - 1)
        shadow = lerp(CascadeShadow(positionWS, normalWS, light, cascade + 1), shadow, blend);
    return MixShadows(baked, shadow, fade, strength);
}
#endif
