using Unity.Burst;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives.Meshes;
using static Unity.Mathematics.math;
using static CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives.Noise;

namespace CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives
{
    [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
    public struct SurfaceJob<N> : IJobFor where N : struct, INoise
    {
        // Each job owns a separate block of at most four vertices.
        [NativeDisableParallelForRestriction] NativeArray<Vertex> vertices;
        Settings settings;
        float3x4 domainTRS;
        float3x3 derivativeMatrix;
        float displacement;

        public void Execute(int i)
        {
            int start = i * 4;
            int last = vertices.Length - 1;
            Vertex a = vertices[start], b = vertices[min(start + 1, last)],
                c = vertices[min(start + 2, last)], d = vertices[min(start + 3, last)];
            float4x3 positions = domainTRS.TransformVectors(transpose(
                new float3x4(a.position, b.position, c.position, d.position)));
            var sample = GetFractalNoise<N>(positions, settings) * displacement;
            a.position.y = sample.v.x; b.position.y = sample.v.y;
            c.position.y = sample.v.z; d.position.y = sample.v.w;
            float4x3 slopes = derivativeMatrix.TransformVectors(sample.Derivatives);
            SetDirections(ref a, slopes.c0.x, slopes.c2.x);
            SetDirections(ref b, slopes.c0.y, slopes.c2.y);
            SetDirections(ref c, slopes.c0.z, slopes.c2.z);
            SetDirections(ref d, slopes.c0.w, slopes.c2.w);
            vertices[start] = a;
            if (start + 1 <= last) vertices[start + 1] = b;
            if (start + 2 <= last) vertices[start + 2] = c;
            if (start + 3 <= last) vertices[start + 3] = d;
        }

        static void SetDirections(ref Vertex vertex, float dx, float dz)
        {
            vertex.normal = normalize(new float3(-dx, 1f, -dz));
            vertex.tangent = new float4(normalize(new float3(1f, dx, 0f)), -1f);
        }

        public static JobHandle ScheduleParallel(Mesh.MeshData data, int resolution,
            Settings settings, SpaceTRS domain, float displacement, JobHandle dependency)
        {
            return new SurfaceJob<N>
            {
                vertices = data.GetVertexData<Vertex>(), settings = settings,
                domainTRS = domain.Matrix, displacement = displacement,
                derivativeMatrix = domain.DerivativeMatrix
            }.ScheduleParallel((data.vertexCount + 3) / 4, resolution, dependency);
        }
    }

    public delegate JobHandle SurfaceJobScheduleDelegate(Mesh.MeshData data, int resolution,
        Settings settings, SpaceTRS domain, float displacement, JobHandle dependency);
}
