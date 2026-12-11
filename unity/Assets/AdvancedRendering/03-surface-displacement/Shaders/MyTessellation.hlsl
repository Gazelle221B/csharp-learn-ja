// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
// 第2回のテッセレーションに、次の2つを足しました。
//   ・接線は、要るパス（TESSELLATION_TANGENT）だけが運ぶ
//   ・カメラの視界の外にある三角形は、係数を 0 にして捨てる（_TESSELLATION_CULLING）
#if !defined(TESSELLATION_INCLUDED)
#define TESSELLATION_INCLUDED

#if !defined(TESSELLATION_VERTEX_PROGRAM)
    #define TESSELLATION_VERTEX_PROGRAM MyVertexProgram
    #define TESSELLATION_VERTEX_OUTPUT InterpolatorsVertex
#endif

struct TessellationControlPoint
{
    float4 vertex : INTERNALTESSPOS;
    float3 normal : NORMAL;
    #if defined(TESSELLATION_TANGENT)
        float4 tangent : TANGENT;
    #endif
    float2 uv : TEXCOORD0;
};

struct TessellationFactors
{
    float edge[3] : SV_TessFactor;
    float inside : SV_InsideTessFactor;
};

TessellationControlPoint MyTessellationVertexProgram(VertexData v)
{
    TessellationControlPoint p;
    p.vertex = v.vertex;
    p.normal = v.normal;
    #if defined(TESSELLATION_TANGENT)
        p.tangent = v.tangent;
    #endif
    p.uv = v.uv;
    return p;
}

float TessellationEdgeFactor(float3 p0, float3 p1)
{
    #if defined(_TESSELLATION_EDGE)
        float edgeLength = distance(p0, p1);
        float3 edgeCenter = (p0 + p1) * 0.5;
        float viewDistance = distance(edgeCenter, GetCameraPositionWS());
        return edgeLength * _ScreenParams.y / (_TessellationEdgeLength * viewDistance);
    #else
        return _TessellationUniform;
    #endif
}

// 3つの点が全部、カメラの視界の面（左・右・下・上のどれか1枚）の外側にあるかを調べます。
// unity_CameraWorldClipPlanes の面は、内側を向いた法線 (xyz) と距離 (w) です。点を (x, y, z, 1) にして内積を取ると、
// 面からの距離（内側が正）になります。bias より小さい（さらに外側にある）点だけを「外」とします。
bool TriangleIsBelowClipPlane(float3 p0, float3 p1, float3 p2, int planeIndex, float bias)
{
    float4 plane = unity_CameraWorldClipPlanes[planeIndex];
    return dot(float4(p0, 1), plane) < bias && dot(float4(p1, 1), plane) < bias && dot(float4(p2, 1), plane) < bias;
}

// 変位で頂点は外へ最大 強さ × 0.5 動くので、その分だけ外側まで残します（原文の bias = −0.5 × 強さ）。
// この回では 0.5 をマテリアルの値（_TessellationCullingBias）にして、0 にすると縁に穴が開くのを確かめられるようにしました。
// 近い面と遠い面（4 と 5）は調べません（原文と同じ）。
bool TriangleIsCulled(float3 p0, float3 p1, float3 p2)
{
    float bias = -_TessellationCullingBias * _DisplacementStrength;
    return TriangleIsBelowClipPlane(p0, p1, p2, 0, bias) || TriangleIsBelowClipPlane(p0, p1, p2, 1, bias)
        || TriangleIsBelowClipPlane(p0, p1, p2, 2, bias) || TriangleIsBelowClipPlane(p0, p1, p2, 3, bias);
}

TessellationFactors MyPatchConstantFunction(InputPatch<TessellationControlPoint, 3> patch)
{
    float3 p0 = TransformObjectToWorld(patch[0].vertex.xyz);
    float3 p1 = TransformObjectToWorld(patch[1].vertex.xyz);
    float3 p2 = TransformObjectToWorld(patch[2].vertex.xyz);
    TessellationFactors f;
    #if defined(_TESSELLATION_CULLING)
        // 係数を 0 にした三角形は、テッセレーターが捨てます（その先の段へは何も渡りません）。
        if (TriangleIsCulled(p0, p1, p2))
        {
            f.edge[0] = f.edge[1] = f.edge[2] = f.inside = 0;
            return f;
        }
    #endif
    f.edge[0] = TessellationEdgeFactor(p1, p2);
    f.edge[1] = TessellationEdgeFactor(p2, p0);
    f.edge[2] = TessellationEdgeFactor(p0, p1);
    f.inside = (TessellationEdgeFactor(p1, p2) + TessellationEdgeFactor(p2, p0) + TessellationEdgeFactor(p0, p1)) * (1 / 3.0);
    return f;
}

[domain("tri")]
[outputcontrolpoints(3)]
[outputtopology("triangle_cw")]
[partitioning("fractional_odd")]
[patchconstantfunc("MyPatchConstantFunction")]
TessellationControlPoint MyHullProgram(InputPatch<TessellationControlPoint, 3> patch, uint id : SV_OutputControlPointID)
{
    return patch[id];
}

#define MY_DOMAIN_PROGRAM_INTERPOLATE(fieldName) data.fieldName = \
    patch[0].fieldName * barycentricCoordinates.x + \
    patch[1].fieldName * barycentricCoordinates.y + \
    patch[2].fieldName * barycentricCoordinates.z;

[domain("tri")]
TESSELLATION_VERTEX_OUTPUT MyDomainProgram(TessellationFactors factors, OutputPatch<TessellationControlPoint, 3> patch,
    float3 barycentricCoordinates : SV_DomainLocation)
{
    VertexData data;
    MY_DOMAIN_PROGRAM_INTERPOLATE(vertex)
    MY_DOMAIN_PROGRAM_INTERPOLATE(normal)
    #if defined(TESSELLATION_TANGENT)
        MY_DOMAIN_PROGRAM_INTERPOLATE(tangent)
    #endif
    MY_DOMAIN_PROGRAM_INTERPOLATE(uv)
    return TESSELLATION_VERTEX_PROGRAM(data);
}

#endif
