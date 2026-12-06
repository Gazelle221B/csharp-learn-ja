#ifndef CUSTOM_OTHER_LIGHTS_INCLUDED
#define CUSTOM_OTHER_LIGHTS_INCLUDED
int _OtherLightCount;
float4 _OtherLightColors[64];
float4 _OtherLightPositions[64];
float4 _OtherLightDirections[64];
float4 _OtherLightSpotAngles[64];
float4 _OtherLightShadowData[64];

// Unity 6000.6 supplies eight 16-bit indices in four 32-bit words.
int GetOtherLightIndex(uint index)
{
    uint4 packed = asuint(unity_PackedLightIndices);
    uint word = packed[index / 2];
    return (int)((word >> ((index & 1u) * 16u)) & 0xFFFFu);
}

float OtherLightAttenuation(int index, float3 positionWS, float4 shadowMask, out float3 direction)
{
    float3 ray = _OtherLightPositions[index].xyz - positionWS;
    float distanceSquared = max(dot(ray, ray), 0.00001);
    direction = ray * rsqrt(distanceSquared);
    float normalizedDistanceSquared = distanceSquared * _OtherLightPositions[index].w;
    float rangeFade = saturate(1.0 - normalizedDistanceSquared * normalizedDistanceSquared);
    float angleFade = saturate(dot(_OtherLightDirections[index].xyz, direction) *
        _OtherLightSpotAngles[index].x + _OtherLightSpotAngles[index].y);
    float shadow = 1;
    #if !defined(_RECEIVE_SHADOWS_OFF)
        int channel = (int)_OtherLightShadowData[index].w;
        if (channel >= 0 && channel < 4)
            shadow = lerp(1, shadowMask[channel], _OtherLightShadowData[index].x);
    #endif
    return shadow * angleFade * angleFade * rangeFade * rangeFade / distanceSquared;
}
#endif
