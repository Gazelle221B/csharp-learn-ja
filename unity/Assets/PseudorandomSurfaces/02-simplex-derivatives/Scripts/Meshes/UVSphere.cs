// Adapted from Catlike Coding, UV Sphere. Original code by Jasper Flick, MIT-0.
using Unity.Mathematics;
using UnityEngine;
using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives.Meshes
{
    public struct UVSphere : IMeshGenerator
    {
        public int Resolution { get; set; }
        int ResolutionU => 4 * Resolution;
        int ResolutionV => 2 * Resolution;
        public int VertexCount => (ResolutionU + 1) * (ResolutionV + 1) - 2;
        public int IndexCount => 6 * ResolutionU * (ResolutionV - 1);
        public int JobLength => ResolutionU + 1;
        public Bounds Bounds => new Bounds(Vector3.zero, 2f * Vector3.one);

        public void Execute<S>(int u, S streams) where S : struct, IMeshStreams
        {
            if (u == 0) ExecuteSeam(streams);
            else ExecuteRegular(u, streams);
        }

        public void ExecuteSeam<S>(S streams) where S : struct, IMeshStreams
        {
            var vertex = new Vertex();
            vertex.tangent = new float4(1f, 0f, 0f, -1f);
            for (int v = 1; v < ResolutionV; v++)
            {
                sincos(PI + PI * v / ResolutionV,
                    out vertex.position.z, out vertex.position.y);
                vertex.normal = vertex.position;
                vertex.texCoord0.y = (float)v / ResolutionV;
                streams.SetVertex(v - 1, vertex);
            }
        }

        public void ExecuteRegular<S>(int u, S streams) where S : struct, IMeshStreams
        {
            int vi = (ResolutionV + 1) * u - 2;
            int ti = 2 * (ResolutionV - 1) * (u - 1);
            var vertex = new Vertex();
            vertex.position.y = vertex.normal.y = -1f;
            sincos(2f * PI * (u - 0.5f) / ResolutionU,
                out vertex.tangent.z, out vertex.tangent.x);
            vertex.tangent.w = -1f;
            vertex.texCoord0.x = (u - 0.5f) / ResolutionU;
            streams.SetVertex(vi, vertex);
            vertex.position.y = vertex.normal.y = 1f;
            vertex.texCoord0.y = 1f;
            streams.SetVertex(vi + ResolutionV, vertex);
            vi++;

            float2 circle;
            sincos(2f * PI * u / ResolutionU, out circle.x, out circle.y);
            vertex.tangent.xz = circle.yx;
            circle.y = -circle.y;
            vertex.texCoord0.x = (float)u / ResolutionU;
            // 継ぎ目には極の頂点がないので、最初の列だけ一つ補う。
            int shiftLeft = (u == 1 ? 0 : -1) - ResolutionV;
            streams.SetTriangle(ti++, vi + new int3(-1, shiftLeft, 0));
            for (int v = 1; v < ResolutionV; v++, vi++)
            {
                sincos(PI + PI * v / ResolutionV,
                    out float radius, out vertex.position.y);
                vertex.position.xz = circle * -radius;
                vertex.normal = vertex.position;
                vertex.texCoord0.y = (float)v / ResolutionV;
                streams.SetVertex(vi, vertex);
                if (v > 1)
                {
                    streams.SetTriangle(ti++, vi + new int3(shiftLeft - 1, shiftLeft, -1));
                    streams.SetTriangle(ti++, vi + new int3(-1, shiftLeft, 0));
                }
            }
            streams.SetTriangle(ti, vi + new int3(shiftLeft - 1, 0, -1));
        }
    }
}
