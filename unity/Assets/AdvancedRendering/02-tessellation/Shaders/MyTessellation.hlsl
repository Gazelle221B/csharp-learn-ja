// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 2 (Tessellation). Code license: MIT-0.
// テッセレーション：三角形を、GPU の上で細かい三角形に分けます。3つの段でできています。
//   hull（ハル）のプログラム      ：三角形ごとに「どれだけ細かく分けるか」（係数）を決める
//   テッセレーター（GPU の決まった仕組み）：係数どおりに三角形を分け、新しい点を作る
//   domain（ドメイン）のプログラム ：新しい点の位置や UV を、元の3つの頂点から混ぜて決める
// 原文の UNITY_domain などは、Built-in の HLSLSupport.cginc にある言い換えのマクロです。URP の HLSLPROGRAM は
// HLSLSupport.cginc を読まないので、HLSL の名前（domain・partitioning など）をそのまま書きます。
#if !defined(TESSELLATION_INCLUDED)
#define TESSELLATION_INCLUDED

// domain のプログラムが最後に呼ぶ頂点のプログラムと、その出す入れ物です。
// 色のパスは MyVertexProgram、深さのパスは MyDepthVertexProgram を、include の前に決めておきます（原文と同じ考え方）。
#if !defined(TESSELLATION_VERTEX_PROGRAM)
    #define TESSELLATION_VERTEX_PROGRAM MyVertexProgram
    #define TESSELLATION_VERTEX_OUTPUT InterpolatorsVertex
#endif

// hull に渡す頂点（制御点）です。テッセレーションの前には何も計算せず、メッシュの値をそのまま運びます。
struct TessellationControlPoint
{
    float4 vertex : INTERNALTESSPOS;
    float3 normal : NORMAL;
    float4 tangent : TANGENT;
    float2 uv : TEXCOORD0;
};

// 三角形ごとの係数です。edge[0] は頂点 0 の向かいの辺、edge[1] は頂点 1 の向かい、edge[2] は頂点 2 の向かいの辺を、
// いくつに分けるかです。inside は内側をいくつに分けるかです。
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
    p.tangent = v.tangent;
    p.uv = v.uv;
    return p;
}

// 1本の辺の係数です。
// Uniform：どの辺もマテリアルの値（_TessellationUniform）です。
// Edge：辺の長さを、カメラからの遠さで割って、画面の上でのおおよその長さ（画素）にし、
//       「1本を _TessellationEdgeLength 画素にしたい」なら何本に分けるかを求めます（原文の最後の式と同じ）。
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

// 三角形ごとに1回だけ呼ばれる関数です（hull の頂点ごとではありません）。
// 位置は世界の座標に直してから測ります。物を拡大しても、辺の長さを正しく測れるようにするためです。
TessellationFactors MyPatchConstantFunction(InputPatch<TessellationControlPoint, 3> patch)
{
    float3 p0 = TransformObjectToWorld(patch[0].vertex.xyz);
    float3 p1 = TransformObjectToWorld(patch[1].vertex.xyz);
    float3 p2 = TransformObjectToWorld(patch[2].vertex.xyz);
    TessellationFactors f;
    f.edge[0] = TessellationEdgeFactor(p1, p2);
    f.edge[1] = TessellationEdgeFactor(p2, p0);
    f.edge[2] = TessellationEdgeFactor(p0, p1);
    // 内側は3本の辺の平均です。
    f.inside = (TessellationEdgeFactor(p1, p2) + TessellationEdgeFactor(p2, p0) + TessellationEdgeFactor(p0, p1)) * (1 / 3.0);
    return f;
}

// hull のプログラム：制御点を1つずつ受け取り、そのまま返します。上の属性で、分け方を GPU に伝えます。
//   domain("tri")              ：三角形を分ける
//   outputcontrolpoints(3)     ：1つの三角形から3つの制御点を出す
//   outputtopology("triangle_cw")：できた三角形の表の向き（時計回り）
//   partitioning               ：係数の数え方（下の3通りをキーワードで選ぶ）
//   patchconstantfunc          ：係数を決める関数の名前
[domain("tri")]
[outputcontrolpoints(3)]
[outputtopology("triangle_cw")]
#if defined(_PARTITIONING_INTEGER)
    // 係数を整数に切り上げて、等しい長さに分けます。
    [partitioning("integer")]
#elif defined(_PARTITIONING_FRACTIONALEVEN)
    // 係数を偶数に切り上げ、端数の分だけ、2本の短い区切りを伸ばします。
    [partitioning("fractional_even")]
#else
    // 係数を奇数に切り上げ、端数の分だけ、2本の短い区切りを伸ばします（原文が使った分け方）。
    [partitioning("fractional_odd")]
#endif
[patchconstantfunc("MyPatchConstantFunction")]
TessellationControlPoint MyHullProgram(InputPatch<TessellationControlPoint, 3> patch, uint id : SV_OutputControlPointID)
{
    return patch[id];
}

// domain のプログラム：テッセレーターが作った新しい点ごとに呼ばれます。
// barycentricCoordinates は、その点が元の3つの頂点にどれだけ近いか（重心座標）です。3つの値を混ぜて、新しい頂点の値を作り、
// いつもの頂点のプログラムに渡します。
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
    MY_DOMAIN_PROGRAM_INTERPOLATE(tangent)
    MY_DOMAIN_PROGRAM_INTERPOLATE(uv)
    return TESSELLATION_VERTEX_PROGRAM(data);
}

#endif
