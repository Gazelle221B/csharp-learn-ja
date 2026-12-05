using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives.Meshes
{
    public struct FlatHexagonGrid : IMeshGenerator
    {
        public int Resolution { get; set; }
        public int VertexCount => 7 * Resolution * Resolution;
        public int IndexCount => 18 * Resolution * Resolution;
        public int JobLength => Resolution;
        public Bounds Bounds => new Bounds(Vector3.zero, new Vector3(
            0.75f + 0.25f / Resolution, 1f,
            (Resolution > 1 ? 0.5f + 0.25f / Resolution : 0.5f) * math.sqrt(3f)));
        public void Execute<S>(int x, S streams) where S : struct, IMeshStreams
        {
            int vi = 7 * Resolution * x, ti = 6 * Resolution * x;
            float h = math.sqrt(3f) / 4f;
            float2 offset = new float2(0f);
            if (Resolution > 1)
            {
                offset.x = -0.375f * (Resolution - 1);
                offset.y = (((x & 1) == 0 ? 0.5f : 1.5f) - Resolution) * h;
            }
            for (int z = 0; z < Resolution; z++, vi += 7, ti += 6)
            {
                float2 center = (new float2(0.75f * x, 2f * h * z) + offset) / Resolution;
                float4 xs = center.x + new float4(-0.5f, -0.25f, 0.25f, 0.5f) / Resolution;
                float2 zs = center.y + new float2(h, -h) / Resolution;
                var vertex = new Vertex();
                vertex.normal.y = 1f;
                vertex.tangent = new float4(1f, 0f, 0f, -1f);
                vertex.position.xz = center;
                vertex.texCoord0 = new float2(0.5f);
                streams.SetVertex(vi, vertex);
                vertex.position.x = xs.x;
                vertex.texCoord0.x = 0f;
                streams.SetVertex(vi + 1, vertex);
                vertex.position.x = xs.y;
                vertex.position.z = zs.x;
                vertex.texCoord0 = new float2(0.25f, 0.5f + h);
                streams.SetVertex(vi + 2, vertex);
                vertex.position.x = xs.z;
                vertex.texCoord0.x = 0.75f;
                streams.SetVertex(vi + 3, vertex);
                vertex.position.x = xs.w;
                vertex.position.z = center.y;
                vertex.texCoord0 = new float2(1f, 0.5f);
                streams.SetVertex(vi + 4, vertex);
                vertex.position.x = xs.z;
                vertex.position.z = zs.y;
                vertex.texCoord0 = new float2(0.75f, 0.5f - h);
                streams.SetVertex(vi + 5, vertex);
                vertex.position.x = xs.y;
                vertex.texCoord0.x = 0.25f;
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
