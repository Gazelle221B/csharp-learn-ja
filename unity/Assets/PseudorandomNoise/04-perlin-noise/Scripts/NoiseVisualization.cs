using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomNoise.PerlinNoise
{
    public sealed class NoiseVisualization : Visualization
    {
        public enum NoiseType { Perlin, Value }

        private static readonly Noise.ScheduleDelegate[,] NoiseJobs = {
            {
                Noise.Job<Noise.Lattice1D<Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.Perlin>>.ScheduleParallel
            },
            {
                Noise.Job<Noise.Lattice1D<Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.Value>>.ScheduleParallel
            }
        };

        [SerializeField] private int seed;
        [SerializeField] private NoiseType noiseType;
        [SerializeField, Range(1, 3)] private int dimensions = 3;
        [SerializeField] private SpaceTRS domain = new SpaceTRS { scale = 8f };
        private NativeArray<float4> noise;
        private ComputeBuffer noiseBuffer;

        public void ConfigureNoise(int noiseSeed, int noiseDimensions, SpaceTRS noiseDomain,
            NoiseType type = NoiseType.Perlin)
        {
            seed = noiseSeed;
            dimensions = Mathf.Clamp(noiseDimensions, 1, 3);
            domain = noiseDomain;
            noiseType = type;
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
            NoiseJobs[(int)noiseType, dimensions - 1](points, noise, pointResolution, seed,
                domain.Matrix, dependency).Complete();
            noiseBuffer.SetData(noise.Reinterpret<float>(16));
        }
    }
}
