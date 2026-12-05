using Unity.Burst;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using CSharpLearnJa.PseudorandomSurfaces.SphericalElevation.Meshes;
using static Unity.Mathematics.math;
using static CSharpLearnJa.PseudorandomSurfaces.SphericalElevation.Noise;

namespace CSharpLearnJa.PseudorandomSurfaces.SphericalElevation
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
        bool isPlane;

        public void Execute(int i)
        {
            int start = i * 4;
            int last = vertices.Length - 1;
            Vertex a = vertices[start], b = vertices[min(start + 1, last)],
                c = vertices[min(start + 2, last)], d = vertices[min(start + 3, last)];
            float4x3 positions = domainTRS.TransformVectors(transpose(
                new float3x4(a.position, b.position, c.position, d.position)));
            var sample = GetFractalNoise<N>(positions, settings) * displacement;
            float4x3 slopes = derivativeMatrix.TransformVectors(sample.Derivatives);
            float3x4 derivatives = transpose(slopes);
            if (isPlane)
            {
                SetPlaneVertex(ref a, sample.v.x, derivatives.c0);
                SetPlaneVertex(ref b, sample.v.y, derivatives.c1);
                SetPlaneVertex(ref c, sample.v.z, derivatives.c2);
                SetPlaneVertex(ref d, sample.v.w, derivatives.c3);
            }
            else
            {
                SetSphereVertex(ref a, sample.v.x, derivatives.c0);
                SetSphereVertex(ref b, sample.v.y, derivatives.c1);
                SetSphereVertex(ref c, sample.v.z, derivatives.c2);
                SetSphereVertex(ref d, sample.v.w, derivatives.c3);
            }
            vertices[start] = a;
            if (start + 1 <= last) vertices[start + 1] = b;
            if (start + 2 <= last) vertices[start + 2] = c;
            if (start + 3 <= last) vertices[start + 3] = d;
        }

        static void SetPlaneVertex(ref Vertex vertex, float value, float3 derivatives)
        {
            vertex.position.y = value;
            vertex.normal = normalize(new float3(-derivatives.x, 1f, -derivatives.z));
            vertex.tangent = new float4(normalize(new float3(1f, derivatives.x, 0f)), -1f);
        }

        public static void SetSphereVertex(ref Vertex vertex, float value, float3 derivatives)
        {
            float3 position = vertex.position;
            float radius = 1f + value;
            // At radius zero the surface collapses. Keep a finite fallback direction.
            float3 slope = derivatives / select(1f, radius, radius != 0f);
            float radialSlope = dot(position, slope);
            vertex.normal = normalizesafe(position - slope + radialSlope * position, position);
            float3 tangent = vertex.tangent.xyz;
            if (csum(abs(tangent)) > 0f)
            {
                tangent += dot(tangent, slope) * position;
                vertex.tangent = new float4(normalizesafe(tangent), -1f);
            }
            vertex.position = position * radius;
        }

        public static JobHandle ScheduleParallel(Mesh.MeshData data, int resolution,
            Settings settings, SpaceTRS domain, float displacement, bool isPlane, JobHandle dependency)
        {
            return new SurfaceJob<N>
            {
                vertices = data.GetVertexData<Vertex>(), settings = settings,
                domainTRS = domain.Matrix, displacement = displacement,
                derivativeMatrix = domain.DerivativeMatrix, isPlane = isPlane
            }.ScheduleParallel((data.vertexCount + 3) / 4, resolution, dependency);
        }
    }

    public delegate JobHandle SurfaceJobScheduleDelegate(Mesh.MeshData data, int resolution,
        Settings settings, SpaceTRS domain, float displacement, bool isPlane, JobHandle dependency);
}
