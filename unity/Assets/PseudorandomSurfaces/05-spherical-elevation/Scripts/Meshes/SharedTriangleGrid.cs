using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomSurfaces.SphericalElevation.Meshes
{
    public struct SharedTriangleGrid : IMeshGenerator
    {
        public int Resolution { get; set; }
        public int VertexCount => (Resolution + 1) * (Resolution + 1);
        public int IndexCount => 6 * Resolution * Resolution;
        public int JobLength => Resolution + 1;
        public Bounds Bounds => new Bounds(Vector3.zero,
            new Vector3(1f + 0.5f / Resolution, 1f, math.sqrt(3f) / 2f));
        public void Execute<S>(int z, S streams) where S : struct, IMeshStreams
        {
            int vi = (Resolution + 1) * z, ti = 2 * Resolution * (z - 1);
            float xOffset = -0.25f;
            float uOffset = 0f;
            int a = -Resolution - 2, b = -Resolution - 1, c = -1, d = 0;
            int3 triangleA = new int3(a, c, d), triangleB = new int3(a, d, b);
            if ((z & 1) == 1)
            {
                xOffset = 0.25f;
                uOffset = 0.5f / (Resolution + 0.5f);
                triangleA = new int3(a, c, b);
                triangleB = new int3(b, c, d);
            }
            xOffset = xOffset / Resolution - 0.5f;
            var vertex = new Vertex();
            vertex.normal.y = 1f;
            vertex.tangent = new float4(1f, 0f, 0f, -1f);
            vertex.position.x = xOffset;
            vertex.position.z = ((float)z / Resolution - 0.5f) * math.sqrt(3f) / 2f;
            vertex.texCoord0.x = uOffset;
            vertex.texCoord0.y = vertex.position.z / (1f + 0.5f / Resolution) + 0.5f;
            streams.SetVertex(vi, vertex);
            vi++;
            for (int x = 1; x <= Resolution; x++, vi++, ti += 2)
            {
                vertex.position.x = (float)x / Resolution + xOffset;
                vertex.texCoord0.x = x / (Resolution + 0.5f) + uOffset;
                streams.SetVertex(vi, vertex);
                if (z > 0)
                {
                    streams.SetTriangle(ti, vi + triangleA);
                    streams.SetTriangle(ti + 1, vi + triangleB);
                }
            }
        }
    }
}
