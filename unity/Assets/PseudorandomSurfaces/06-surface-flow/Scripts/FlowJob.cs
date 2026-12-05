using Unity.Burst;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.ParticleSystemJobs;
using static Unity.Mathematics.math;
using static CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow.Noise;

namespace CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow
{
    public struct FlowSample4
    {
        public float4x3 Positions, Velocities;
    }

    [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
    public struct FlowJob<N> : IJobParticleSystemParallelForBatch where N : struct, INoise
    {
        Settings settings;
        float3x4 domainTRS;
        float3x3 derivativeMatrix;
        float displacement;
        bool isPlane, isCurl;

        public void Execute(ParticleSystemJobData data, int startIndex, int count)
        {
            var positions = data.positions;
            var velocities = data.velocities;
            var px = positions.x;
            var py = positions.y;
            var pz = positions.z;
            var vx = velocities.x;
            var vy = velocities.y;
            var vz = velocities.z;
            var life = data.aliveTimePercent;
            // 最後の1〜3粒も、読み取る最後の粒を複製して4本分の計算に含めます。
            int last = startIndex + count - 1;
            for (int start = startIndex; start <= last; start += 4)
            {
                int b = min(start + 1, last), c = min(start + 2, last), d = min(start + 3, last);
                float4x3 p = new float4x3(
                    new float4(px[start], px[b], px[c], px[d]),
                    new float4(py[start], py[b], py[c], py[d]),
                    new float4(pz[start], pz[b], pz[c], pz[d]));
                if (isPlane) p.c1 = 0f;
                else p = p.NormalizeRows();
                Sample4 noise = GetFractalNoise<N>(domainTRS.TransformVectors(p), settings) * displacement;
                noise.Derivatives = derivativeMatrix.TransformVectors(noise.Derivatives);
                FlowSample4 result = ApplyNoise(p, noise, isPlane, isCurl);
                for (int lane = 0; lane < min(4, last - start + 1); lane++)
                {
                    int index = start + lane;
                    px[index] = result.Positions.c0[lane];
                    py[index] = result.Positions.c1[lane];
                    pz[index] = result.Positions.c2[lane];
                    vx[index] = result.Velocities.c0[lane];
                    vy[index] = result.Velocities.c1[lane];
                    vz[index] = result.Velocities.c2[lane];
                    if (isPlane && (abs(p.c0[lane]) > 0.5f || abs(p.c2[lane]) > 0.5f))
                        life[index] = 100f;
                }
            }
        }

        public static FlowSample4 ApplyNoise(float4x3 p, Sample4 noise, bool isPlane, bool isCurl)
        {
            if (isPlane)
            {
                p.c1 = noise.v + 0.05f;
                return new FlowSample4
                {
                    Positions = p,
                    Velocities = isCurl ? new float4x3(noise.dz, 0f, -noise.dx)
                        : new float4x3(-noise.dx, 0f, -noise.dz)
                };
            }

            float4 radius = 1f + noise.v;
            // 半径0では面の向きが決まりません。描画を続けられる有限の値を使います。
            float4 divisor = select(1f, radius, radius != 0f);
            float4x3 slopes = new float4x3(noise.dx / divisor, noise.dy / divisor, noise.dz / divisor);
            float4 radial = p.c0 * slopes.c0 + p.c1 * slopes.c1 + p.c2 * slopes.c2;
            slopes.c0 -= radial * p.c0;
            slopes.c1 -= radial * p.c1;
            slopes.c2 -= radial * p.c2;
            return new FlowSample4
            {
                Positions = new float4x3(p.c0 * (radius + 0.05f), p.c1 * (radius + 0.05f), p.c2 * (radius + 0.05f)),
                Velocities = isCurl ? new float4x3(
                    p.c1 * slopes.c2 - p.c2 * slopes.c1,
                    p.c2 * slopes.c0 - p.c0 * slopes.c2,
                    p.c0 * slopes.c1 - p.c1 * slopes.c0)
                    : new float4x3(-slopes.c0, -slopes.c1, -slopes.c2)
            };
        }

        public static JobHandle ScheduleParallel(ParticleSystem system, Settings settings,
            SpaceTRS domain, float displacement, bool isPlane, bool isCurl)
        {
            return new FlowJob<N>
            {
                settings = settings, domainTRS = domain.Matrix, derivativeMatrix = domain.DerivativeMatrix,
                displacement = displacement, isPlane = isPlane, isCurl = isCurl
            }.ScheduleBatch(system, 4);
        }
    }

    public delegate JobHandle FlowJobScheduleDelegate(ParticleSystem system, Settings settings,
        SpaceTRS domain, float displacement, bool isPlane, bool isCurl);
}
