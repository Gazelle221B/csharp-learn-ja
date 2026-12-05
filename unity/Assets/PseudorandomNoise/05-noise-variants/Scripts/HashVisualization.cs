using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using static Unity.Mathematics.math;

namespace CSharpLearnJa.PseudorandomNoise.NoiseVariants
{
    public sealed class HashVisualization : Visualization
    {
        [SerializeField] private int seed;
        [SerializeField] private SpaceTRS domain = new SpaceTRS { scale = 8f };
        private NativeArray<uint4> hashes;
        private ComputeBuffer hashesBuffer;

        protected override void EnableVisualization(int dataLength, MaterialPropertyBlock properties)
        {
            hashes = new NativeArray<uint4>(dataLength, Allocator.Persistent);
            hashesBuffer = new ComputeBuffer(dataLength * 4, 4);
            properties.SetBuffer("_Hashes", hashesBuffer);
        }

        protected override void DisableVisualization()
        {
            hashes.Dispose();
            hashesBuffer.Release();
            hashesBuffer = null;
        }

        protected override void UpdateVisualization(NativeArray<float3x4> points,
            int pointResolution, JobHandle dependency)
        {
            new HashJob {
                positions = points, hashes = hashes,
                hash = SmallXXHash.Seed(seed), domainTRS = domain.Matrix
            }.ScheduleParallel(hashes.Length, pointResolution, dependency).Complete();
            hashesBuffer.SetData(hashes.Reinterpret<uint>(16));
        }

        [BurstCompile(FloatPrecision.Standard, FloatMode.Fast, CompileSynchronously = true)]
        public struct HashJob : IJobFor
        {
            [ReadOnly] public NativeArray<float3x4> positions;
            [WriteOnly] public NativeArray<uint4> hashes;
            public SmallXXHash4 hash;
            public float3x4 domainTRS;

            public void Execute(int index)
            {
                float4x3 point = domainTRS.TransformVectors(transpose(positions[index]));
                hashes[index] = hash.Eat((int4)floor(point.c0))
                    .Eat((int4)floor(point.c1)).Eat((int4)floor(point.c2));
            }
        }
    }
}
