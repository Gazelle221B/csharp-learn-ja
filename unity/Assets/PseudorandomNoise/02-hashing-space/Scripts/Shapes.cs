using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomNoise.HashingSpace
{
    public enum Shape { Plane, Sphere, Torus }

    public static class Shapes
    {
        public struct Point4 { public float4x3 positions, normals; }
        public interface IShape
        {
            Point4 GetPoint4(int index, float resolution, float inverseResolution);
        }

        public static float4x2 IndexTo4UV(int index, float resolution, float inverseResolution)
        {
            float4 indices = 4f * index + new float4(0f, 1f, 2f, 3f);
            // 512 行まで、丸め誤差で行の先頭が前の行へ戻らないようにする。
            float4 rows = floor(inverseResolution * indices + 0.0001f);
            return new float4x2(
                inverseResolution * (indices - resolution * rows + 0.5f),
                inverseResolution * (rows + 0.5f));
        }

        public struct Plane : IShape
        {
            public Point4 GetPoint4(int index, float resolution, float inverseResolution)
            {
                float4x2 uv = IndexTo4UV(index, resolution, inverseResolution);
                return new Point4 {
                    positions = new float4x3(uv.c0 - 0.5f, 0f, uv.c1 - 0.5f),
                    normals = new float4x3(0f, 1f, 0f)
                };
            }
        }

        public struct Sphere : IShape
        {
            public Point4 GetPoint4(int index, float resolution, float inverseResolution)
            {
                float4x2 uv = IndexTo4UV(index, resolution, inverseResolution);
                float4 x = uv.c0 - 0.5f, y = uv.c1 - 0.5f;
                float4 z = 0.5f - abs(x) - abs(y);
                float4 offset = max(-z, 0f);
                x += select(-offset, offset, x < 0f);
                y += select(-offset, offset, y < 0f);
                float4 radius = 0.5f * rsqrt(x * x + y * y + z * z);
                float4x3 positions = new float4x3(x * radius, y * radius, z * radius);
                return new Point4 { positions = positions, normals = positions };
            }
        }

        public struct Torus : IShape
        {
            public Point4 GetPoint4(int index, float resolution, float inverseResolution)
            {
                float4x2 uv = IndexTo4UV(index, resolution, inverseResolution);
                float4 ring = 0.375f + 0.125f * cos(2f * PI * uv.c1);
                float4 sine = sin(2f * PI * uv.c0), cosine = cos(2f * PI * uv.c0);
                float4x3 positions = new float4x3(
                    ring * sine, 0.125f * sin(2f * PI * uv.c1), ring * cosine);
                float4x3 normals = positions;
                normals.c0 -= 0.375f * sine;
                normals.c2 -= 0.375f * cosine;
                return new Point4 { positions = positions, normals = normals };
            }
        }

        public static float4x3 TransformVectors(float3x4 trs, float4x3 values, float w = 1f) =>
            new float4x3(
                trs.c0.x * values.c0 + trs.c1.x * values.c1 + trs.c2.x * values.c2 + trs.c3.x * w,
                trs.c0.y * values.c0 + trs.c1.y * values.c1 + trs.c2.y * values.c2 + trs.c3.y * w,
                trs.c0.z * values.c0 + trs.c1.z * values.c1 + trs.c2.z * values.c2 + trs.c3.z * w);

        public delegate JobHandle ScheduleDelegate(
            NativeArray<float3x4> positions, NativeArray<float3x4> normals,
            int resolution, float4x4 trs, JobHandle dependency);

        [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
        public struct Job<S> : IJobFor where S : struct, IShape
        {
            [WriteOnly] public NativeArray<float3x4> positions, normals;
            public float resolution, inverseResolution;
            public float3x4 positionTRS, normalTRS;

            public void Execute(int index)
            {
                Point4 point = default(S).GetPoint4(index, resolution, inverseResolution);
                positions[index] = transpose(TransformVectors(positionTRS, point.positions));
                float3x4 normal = transpose(TransformVectors(normalTRS, point.normals, 0f));
                normals[index] = new float3x4(
                    normalize(normal.c0), normalize(normal.c1), normalize(normal.c2), normalize(normal.c3));
            }

            public static JobHandle ScheduleParallel(
                NativeArray<float3x4> positions, NativeArray<float3x4> normals,
                int resolution, float4x4 trs, JobHandle dependency)
            {
                float4x4 normalMatrix = transpose(inverse(trs));
                return new Job<S> {
                    positions = positions, normals = normals,
                    resolution = resolution, inverseResolution = 1f / resolution,
                    positionTRS = new float3x4(trs.c0.xyz, trs.c1.xyz, trs.c2.xyz, trs.c3.xyz),
                    normalTRS = new float3x4(normalMatrix.c0.xyz, normalMatrix.c1.xyz,
                        normalMatrix.c2.xyz, normalMatrix.c3.xyz)
                }.ScheduleParallel(positions.Length, resolution, dependency);
            }
        }
    }
}
