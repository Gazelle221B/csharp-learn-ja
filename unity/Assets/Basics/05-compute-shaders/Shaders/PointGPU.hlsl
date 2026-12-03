#ifndef BASICS_POINT_GPU_INCLUDED
#define BASICS_POINT_GPU_INCLUDED

// UnityPerMaterial に入れておくと、MaterialPropertyBlock からも Material からも設定できる
CBUFFER_START(UnityPerMaterial)
    float _Step;
CBUFFER_END

#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
    StructuredBuffer<float3> _Positions;
#endif

// #pragma instancing_options procedural:ConfigureProcedural で指定した関数。
// 頂点シェーダーの UNITY_SETUP_INSTANCE_ID から、インスタンスごとに呼ばれる
void ConfigureProcedural () {
#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED)
    float3 position = _Positions[unity_InstanceID];

    // 位置と一様なスケール (_Step) だけの変換行列を手で組み立てる
    unity_ObjectToWorld = 0.0;
    unity_ObjectToWorld._m03_m13_m23_m33 = float4(position, 1.0);
    unity_ObjectToWorld._m00_m11_m22 = _Step;

    // 法線の変換用の逆行列。一様スケールなので 1 / _Step を対角に、移動は逆向き
    unity_WorldToObject = 0.0;
    unity_WorldToObject._m03_m13_m23_m33 = float4(-position / _Step, 1.0);
    unity_WorldToObject._m00_m11_m22 = 1.0 / _Step;
#endif
}

#endif
