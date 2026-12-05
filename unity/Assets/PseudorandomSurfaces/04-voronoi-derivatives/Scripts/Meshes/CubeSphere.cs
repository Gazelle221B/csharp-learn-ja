// Adapted from Catlike Coding, Cube Sphere. Original code by Jasper Flick, MIT-0.
using Unity.Mathematics;
using UnityEngine;
using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives.Meshes
{
    public struct CubeSphere : IMeshGenerator
    {
        public int Resolution { get; set; }
        public int VertexCount => 24 * Resolution * Resolution;
        public int IndexCount => 36 * Resolution * Resolution;
        public int JobLength => 6 * Resolution;
        public Bounds Bounds => new Bounds(Vector3.zero, 2f * Vector3.one);

        struct Side
        {
            public int id;
            public float3 uvOrigin, uVector, vVector;
        }

        static Side GetSide(int id) => id switch
        {
            0 => new Side { id = id, uvOrigin = -1f, uVector = 2f * right(), vVector = 2f * up() },
            1 => new Side { id = id, uvOrigin = new float3(1f, -1f, -1f), uVector = 2f * forward(), vVector = 2f * up() },
            2 => new Side { id = id, uvOrigin = -1f, uVector = 2f * forward(), vVector = 2f * right() },
            3 => new Side { id = id, uvOrigin = new float3(-1f, -1f, 1f), uVector = 2f * up(), vVector = 2f * right() },
            4 => new Side { id = id, uvOrigin = -1f, uVector = 2f * up(), vVector = 2f * forward() },
            _ => new Side { id = id, uvOrigin = new float3(-1f, 1f, -1f), uVector = 2f * right(), vVector = 2f * forward() }
        };

        public static float3 CubeToSphere(float3 p) => p * sqrt(
            1f - ((p * p).yxx + (p * p).zzy) / 2f + (p * p).yxx * (p * p).zzy / 3f);

        public void Execute<S>(int i, S streams) where S : struct, IMeshStreams =>
            ExecuteMapped(i, streams, 0);

        public void ExecuteMapped<S>(int i, S streams, int projection) where S : struct, IMeshStreams
        {
            int u = i / 6;
            Side side = GetSide(i - 6 * u);
            int vi = 4 * Resolution * (Resolution * side.id + u);
            int ti = 2 * Resolution * (Resolution * side.id + u);
            float3 uA = side.uvOrigin + side.uVector * u / Resolution;
            float3 uB = side.uvOrigin + side.uVector * (u + 1) / Resolution;
            float3 pA = Map(uA, projection), pB = Map(uB, projection);
            var vertex = new Vertex();
            vertex.tangent = new float4(normalize(pB - pA), -1f);
            for (int v = 1; v <= Resolution; v++, vi += 4, ti += 2)
            {
                float3 pC = Map(uA + side.vVector * v / Resolution, projection);
                float3 pD = Map(uB + side.vVector * v / Resolution, projection);
                vertex.position = pA;
                vertex.normal = normalize(cross(pC - pA, vertex.tangent.xyz));
                vertex.texCoord0 = 0f;
                streams.SetVertex(vi, vertex);
                vertex.position = pB;
                vertex.normal = normalize(cross(pD - pB, vertex.tangent.xyz));
                vertex.texCoord0 = new float2(1f, 0f);
                streams.SetVertex(vi + 1, vertex);
                vertex.position = pC;
                vertex.tangent.xyz = normalize(pD - pC);
                vertex.normal = normalize(cross(pC - pA, vertex.tangent.xyz));
                vertex.texCoord0 = new float2(0f, 1f);
                streams.SetVertex(vi + 2, vertex);
                vertex.position = pD;
                vertex.normal = normalize(cross(pD - pB, vertex.tangent.xyz));
                vertex.texCoord0 = 1f;
                streams.SetVertex(vi + 3, vertex);
                streams.SetTriangle(ti, vi + new int3(0, 2, 1));
                streams.SetTriangle(ti + 1, vi + new int3(1, 2, 3));
                pA = pC;
                pB = pD;
            }
        }

        static float3 Map(float3 p, int projection)
        {
            if (projection == 1) return normalize(p);
            if (projection == 2) return p;
            return CubeToSphere(p);
        }
    }

    public struct NormalizedCubeSphere : IMeshGenerator
    {
        CubeSphere generator;
        public int Resolution { get => generator.Resolution; set => generator.Resolution = value; }
        public int VertexCount => generator.VertexCount;
        public int IndexCount => generator.IndexCount;
        public int JobLength => generator.JobLength;
        public Bounds Bounds => generator.Bounds;
        public void Execute<S>(int i, S streams) where S : struct, IMeshStreams =>
            generator.ExecuteMapped(i, streams, 1);
    }

    public struct Cube : IMeshGenerator
    {
        CubeSphere generator;
        public int Resolution { get => generator.Resolution; set => generator.Resolution = value; }
        public int VertexCount => generator.VertexCount;
        public int IndexCount => generator.IndexCount;
        public int JobLength => generator.JobLength;
        public Bounds Bounds => generator.Bounds;
        public void Execute<S>(int i, S streams) where S : struct, IMeshStreams =>
            generator.ExecuteMapped(i, streams, 2);
    }
}
