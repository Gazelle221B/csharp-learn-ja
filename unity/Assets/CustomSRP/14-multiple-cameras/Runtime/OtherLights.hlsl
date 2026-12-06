#ifndef CUSTOM_OTHER_LIGHTS_INCLUDED
#define CUSTOM_OTHER_LIGHTS_INCLUDED
int _OtherLightCount;
float4 _OtherLightColors[64];
float4 _OtherLightMasks[64];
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

float OtherLightAttenuation(int index, float3 positionWS, float3 interpolatedNormal,
    float4 shadowMask, float shadowFade, out float3 direction)
{
    float3 ray = _OtherLightPositions[index].xyz - positionWS;
    float distanceSquared = max(dot(ray, ray), 0.00001);
    direction = ray * rsqrt(distanceSquared);
    float normalizedDistanceSquared = distanceSquared * _OtherLightPositions[index].w;
    float rangeFade = saturate(1.0 - normalizedDistanceSquared * normalizedDistanceSquared);
    float angleFade = saturate(dot(_OtherLightDirections[index].xyz, direction) *
        _OtherLightSpotAngles[index].x + _OtherLightSpotAngles[index].y);
    if (angleFade <= 0 || rangeFade <= 0) return 0;
    float shadow = OtherShadow(_OtherLightShadowData[index], positionWS, interpolatedNormal,
        ray, _OtherLightDirections[index].xyz, shadowMask, shadowFade);
    return shadow * angleFade * angleFade * rangeFade * rangeFade / distanceSquared;
}
#endif
