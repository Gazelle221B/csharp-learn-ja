using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearnJa.PseudorandomNoise.NoiseVariants
{
    public sealed class NoiseVisualization : Visualization
    {
        public enum NoiseType { Perlin, PerlinTurbulence, Value, ValueTurbulence }

        private static readonly Noise.ScheduleDelegate[,] NoiseJobs = {
            {
                Noise.Job<Noise.Lattice1D<Noise.LatticeNormal, Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice1D<Noise.LatticeTiling, Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeNormal, Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeTiling, Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeNormal, Noise.Perlin>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeTiling, Noise.Perlin>>.ScheduleParallel
            },
            {
                Noise.Job<Noise.Lattice1D<Noise.LatticeNormal, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice1D<Noise.LatticeTiling, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeNormal, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeTiling, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeNormal, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeTiling, Noise.Turbulence<Noise.Perlin>>>.ScheduleParallel
            },
            {
                Noise.Job<Noise.Lattice1D<Noise.LatticeNormal, Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice1D<Noise.LatticeTiling, Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeNormal, Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeTiling, Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeNormal, Noise.Value>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeTiling, Noise.Value>>.ScheduleParallel
            },
            {
                Noise.Job<Noise.Lattice1D<Noise.LatticeNormal, Noise.Turbulence<Noise.Value>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice1D<Noise.LatticeTiling, Noise.Turbulence<Noise.Value>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeNormal, Noise.Turbulence<Noise.Value>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice2D<Noise.LatticeTiling, Noise.Turbulence<Noise.Value>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeNormal, Noise.Turbulence<Noise.Value>>>.ScheduleParallel,
                Noise.Job<Noise.Lattice3D<Noise.LatticeTiling, Noise.Turbulence<Noise.Value>>>.ScheduleParallel
            }
        };

        [SerializeField] private Noise.Settings noiseSettings = Noise.Settings.Default;
        [SerializeField] private bool tiling;
        [SerializeField] private NoiseType noiseType;
        [SerializeField, Range(1, 3)] private int dimensions = 3;
        [SerializeField] private SpaceTRS domain = new SpaceTRS { scale = 1f };
        private NativeArray<float4> noise;
        private ComputeBuffer noiseBuffer;

        public void ConfigureNoise(Noise.Settings settings, int noiseDimensions, SpaceTRS noiseDomain,
            NoiseType type = NoiseType.Perlin, bool tile = false)
        {
            noiseSettings = settings;
            tiling = tile;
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
            NoiseJobs[(int)noiseType, 2 * dimensions - (tiling ? 1 : 2)](points, noise, pointResolution, noiseSettings,
                domain.Matrix, dependency).Complete();
            noiseBuffer.SetData(noise.Reinterpret<float>(16));
        }
    }
}
