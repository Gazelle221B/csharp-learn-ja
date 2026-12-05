using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomNoise.ValueNoise
{
    public sealed class NoiseVisualization : Visualization
    {
        private static readonly Noise.ScheduleDelegate[] NoiseJobs = {
            Noise.Job<Noise.Lattice1D>.ScheduleParallel,
            Noise.Job<Noise.Lattice2D>.ScheduleParallel,
            Noise.Job<Noise.Lattice3D>.ScheduleParallel
        };

        [SerializeField] private int seed;
        [SerializeField, Range(1, 3)] private int dimensions = 3;
        [SerializeField] private SpaceTRS domain = new SpaceTRS { scale = 8f };
        private NativeArray<float4> noise;
        private ComputeBuffer noiseBuffer;

        public void ConfigureNoise(int noiseSeed, int noiseDimensions, SpaceTRS noiseDomain)
        {
            seed = noiseSeed;
            dimensions = Mathf.Clamp(noiseDimensions, 1, 3);
            domain = noiseDomain;
            Refresh();
        }

        protected override void EnableVisualization(int dataLength, MaterialPropertyBlock properties)
        {
            noise = new NativeArray<float4>(dataLength, Allocator.Persistent);
            noiseBuffer = new ComputeBuffer(dataLength * 4, 4);
            properties.SetBuffer("_Noise", noiseBuffer);
        }

        protected override void DisableVisualization()
        {
            noise.Dispose();
            noiseBuffer.Release();
            noiseBuffer = null;
        }

        protected override void UpdateVisualization(NativeArray<float3x4> points,
            int pointResolution, JobHandle dependency)
        {
            NoiseJobs[dimensions - 1](points, noise, pointResolution, seed,
                domain.Matrix, dependency).Complete();
            noiseBuffer.SetData(noise.Reinterpret<float>(16));
        }
    }
}
