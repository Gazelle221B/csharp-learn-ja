// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 1 (Flat and Wireframe Shading). Code license: MIT-0.
// geometry のプログラムで、三角形ごとに平らな法線と、頂点ごとの重心座標を付けます。
// 画素のプログラムは、重心座標から「いちばん近い辺までの近さ」を求めて、辺の近くを線の色で塗ります。
#if !defined(FLAT_WIREFRAME_INCLUDED)
#define FLAT_WIREFRAME_INCLUDED

// geometry のプログラムが足す値です。重心座標の x と y だけを渡し、z は 1 − x − y で求めます。
#define CUSTOM_GEOMETRY_INTERPOLATORS float2 barycentricCoordinates : TEXCOORD9;

#include "MyLightingInput.hlsl"

// 面の色に、ワイヤーフレームの線を重ねます。
half3 GetAlbedoWithWireframe(Interpolators i)
{
    half3 albedo = GetAlbedo(i);
    float3 barys;
    barys.xy = i.barycentricCoordinates;
    barys.z = 1 - barys.x - barys.y;
    // fwidth は「となりの画素へ行くと、値がどれだけ変わるか」（|ddx| ＋ |ddy|）です。
    // 太さとなめらかさにこれを掛けると、三角形が近くても遠くても、画面の上で同じ画素数の線になります。
    float3 deltas = fwidth(barys);
    float3 smoothing = deltas * _WireframeSmoothing;
    float3 thickness = deltas * _WireframeThickness;
    // 辺から thickness までは 0（線）、そこから smoothing の幅でなめらかに 1（面）へ変わります。
    barys = smoothstep(thickness, thickness + smoothing, barys);
    float minBary = min(barys.x, min(barys.y, barys.z));
    return lerp(_WireframeColor.rgb, albedo, minBary);
}

// 画素のプログラムが使う色の関数を、線のある方に差し替えてから、光の計算を読みます。
#define ALBEDO_FUNCTION GetAlbedoWithWireframe
#include "MyLighting.hlsl"

struct InterpolatorsGeometry
{
    InterpolatorsVertex data;
    CUSTOM_GEOMETRY_INTERPOLATORS
};

// 三角形の3つの頂点を一度に受け取り、3つの頂点を出します（maxvertexcount(3)）。
[maxvertexcount(3)]
void MyGeometryProgram(triangle InterpolatorsVertex i[3], inout TriangleStream<InterpolatorsGeometry> stream)
{
    // 三角形の2本の辺の外積が、面に垂直な向き（三角形の法線）です。3つの頂点に同じ法線を入れます。
    float3 p0 = i[0].worldPos;
    float3 p1 = i[1].worldPos;
    float3 p2 = i[2].worldPos;
    float3 triangleNormal = normalize(cross(p1 - p0, p2 - p0));
    i[0].normal = triangleNormal;
    i[1].normal = triangleNormal;
    i[2].normal = triangleNormal;

    // 重心座標：その頂点では自分の成分が 1、ほかが 0 です。三角形の中では混ざり、
    // ある成分が 0 になるのは、その頂点の向かいの辺の上です。
    InterpolatorsGeometry g0, g1, g2;
    g0.data = i[0];
    g1.data = i[1];
    g2.data = i[2];
    g0.barycentricCoordinates = float2(1, 0);
    g1.barycentricCoordinates = float2(0, 1);
    g2.barycentricCoordinates = float2(0, 0);
    stream.Append(g0);
    stream.Append(g1);
    stream.Append(g2);
}

#endif
