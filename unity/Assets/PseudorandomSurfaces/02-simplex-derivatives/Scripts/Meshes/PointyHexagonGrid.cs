using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives.Meshes
{
    public struct PointyHexagonGrid : IMeshGenerator
    {
        public int Resolution { get; set; }
        public int VertexCount => 7 * Resolution * Resolution;
        public int IndexCount => 18 * Resolution * Resolution;
        public int JobLength => Resolution;
        public Bounds Bounds => new Bounds(Vector3.zero, new Vector3(
            (Resolution > 1 ? 0.5f + 0.25f / Resolution : 0.5f) * math.sqrt(3f),
            1f, 0.75f + 0.25f / Resolution));
        public void Execute<S>(int z, S streams) where S : struct, IMeshStreams
        {
            int vi = 7 * Resolution * z, ti = 6 * Resolution * z;
            float h = math.sqrt(3f) / 4f;
            float2 offset = new float2(0f);
            if (Resolution > 1)
            {
                offset.x = (((z & 1) == 0 ? 0.5f : 1.5f) - Resolution) * h;
                offset.y = -0.375f * (Resolution - 1);
            }
            for (int x = 0; x < Resolution; x++, vi += 7, ti += 6)
            {
                float2 center = (new float2(2f * h * x, 0.75f * z) + offset) / Resolution;
                float2 xs = center.x + new float2(-h, h) / Resolution;
                float4 zs = center.y + new float4(-0.5f, -0.25f, 0.25f, 0.5f) / Resolution;
                var vertex = new Vertex();
                vertex.normal.y = 1f;
                vertex.tangent = new float4(1f, 0f, 0f, -1f);
                vertex.position.xz = center;
                vertex.texCoord0 = new float2(0.5f);
                streams.SetVertex(vi, vertex);
                vertex.position.z = zs.x;
                vertex.texCoord0.y = 0f;
                streams.SetVertex(vi + 1, vertex);
                vertex.position.x = xs.x;
                vertex.position.z = zs.y;
                vertex.texCoord0 = new float2(0.5f - h, 0.25f);
                streams.SetVertex(vi + 2, vertex);
                vertex.position.z = zs.z;
                vertex.texCoord0.y = 0.75f;
                streams.SetVertex(vi + 3, vertex);
                vertex.position.x = center.x;
                vertex.position.z = zs.w;
                vertex.texCoord0 = new float2(0.5f, 1f);
                streams.SetVertex(vi + 4, vertex);
                vertex.position.x = xs.y;
                vertex.position.z = zs.z;
                vertex.texCoord0 = new float2(0.5f + h, 0.75f);
                streams.SetVertex(vi + 5, vertex);
                vertex.position.z = zs.y;
                vertex.texCoord0.y = 0.25f;
                streams.SetVertex(vi + 6, vertex);
                streams.SetTriangle(ti, vi + new int3(0, 1, 2));
                streams.SetTriangle(ti + 1, vi + new int3(0, 2, 3));
                streams.SetTriangle(ti + 2, vi + new int3(0, 3, 4));
                streams.SetTriangle(ti + 3, vi + new int3(0, 4, 5));
                streams.SetTriangle(ti + 4, vi + new int3(0, 5, 6));
                streams.SetTriangle(ti + 5, vi + new int3(0, 6, 1));
            }
        }
    }
}
