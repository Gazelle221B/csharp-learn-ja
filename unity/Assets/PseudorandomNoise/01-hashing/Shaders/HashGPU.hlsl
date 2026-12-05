#ifndef PSEUDORANDOM_HASH_GPU_INCLUDED
#define PSEUDORANDOM_HASH_GPU_INCLUDED

CBUFFER_START(UnityPerMaterial)
    float4 _Config;
CBUFFER_END

#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
    StructuredBuffer<uint> _Hashes;
#endif

void ConfigureProcedural()
{
#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
    // CPU のジョブと同じ余裕を取り、描画位置と色の住所をそろえる。
    float v = floor(_Config.y * unity_InstanceID + 0.0001);
    float u = unity_InstanceID - _Config.x * v;
    float3 position = float3(
        _Config.y * (u + 0.5) - 0.5,
        _Config.z * ((_Hashes[unity_InstanceID] >> 24) / 255.0 - 0.5),
        _Config.y * (v + 0.5) - 0.5
    );
    unity_ObjectToWorld = 0.0;
    unity_ObjectToWorld._m03_m13_m23_m33 = float4(position, 1.0);
    unity_ObjectToWorld._m00_m11_m22 = _Config.y;

    unity_WorldToObject = 0.0;
    unity_WorldToObject._m03_m13_m23_m33 = float4(-position / _Config.y, 1.0);
    unity_WorldToObject._m00_m11_m22 = 1.0 / _Config.y;
#endif
}

float3 GetHashColor()
{
#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
    uint hash = _Hashes[unity_InstanceID];
    return float3(hash & 255, (hash >> 8) & 255, (hash >> 16) & 255) / 255.0;
#else
    return 1.0;
#endif
}

// Shader Graph の Custom Function でも同じ値を使える。
void ShaderGraphFunction_float(float3 In, out float3 Out, out float3 Color)
{
    Out = In;
    Color = GetHashColor();
}

void ShaderGraphFunction_half(half3 In, out half3 Out, out half3 Color)
{
    Out = In;
    Color = GetHashColor();
}
#endif
