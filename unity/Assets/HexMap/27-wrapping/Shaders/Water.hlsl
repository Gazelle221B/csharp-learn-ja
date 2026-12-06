#ifndef HEX_MAP_WATER_INCLUDED
#define HEX_MAP_WATER_INCLUDED

float Foam(float shore, float2 worldXZ)
{
    shore = sqrt(saturate(shore)) * 0.9;
    float4 noise = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, WrapTextureUV(worldXZ + _Time.y * 0.25, 0.015, 2.0));
    float foam1 = sin((shore + noise.x * (1 - shore)) * 10 - _Time.y);
    foam1 *= foam1;
    float foam2 = sin((shore + noise.y * (1 - shore)) * 10 + _Time.y + 2);
    foam2 *= foam2 * 0.7;
    return max(foam1, foam2) * shore;
}

float Waves(float2 worldXZ)
{
    float4 noise1 = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, WrapTextureUV(worldXZ + float2(0, _Time.y), 0.025, 3.0));
    float4 noise2 = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, WrapTextureUV(worldXZ + float2(_Time.y, 0), 0.025, 3.0));
    float waveXScale = WrapTextureScale(0.1 / 6.28318530718) * 6.28318530718;
    float blendWave = sin(worldXZ.x * waveXScale + worldXZ.y * 0.1 + noise1.y + noise2.z + _Time.y);
    blendWave *= blendWave;
    float waves = lerp(noise1.z, noise1.w, blendWave) + lerp(noise2.x, noise2.y, blendWave);
    return smoothstep(0.75, 2, waves);
}

float River(float2 riverUV)
{
    float2 uv = float2(riverUV.x * 0.0625 + _Time.y * 0.005, riverUV.y - _Time.y * 0.25);
    float2 uv2 = float2(riverUV.x * 0.0625 - _Time.y * 0.0052, riverUV.y - _Time.y * 0.23);
    return SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv).r *
        SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv2).a;
}
#endif
