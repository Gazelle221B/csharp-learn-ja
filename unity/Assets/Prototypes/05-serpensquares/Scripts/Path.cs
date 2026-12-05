using System;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class Path : IDisposable
    {
        WalkersJob job;
        JobHandle handle;
        public int Length { get { Complete(); return job.segments.Length; } }
        public NativeArray<Walker> Walkers { get { Complete(); return job.walkers.AsArray(); } }

        public Path()
        {
            job = new WalkersJob
            {
                segments = new NativeList<PathSegment>(64, Allocator.Persistent),
                walkers = new NativeList<Walker>(64, Allocator.Persistent),
                states = new NativeList<WalkerState>(64, Allocator.Persistent),
                cooldown = new NativeArray<float>(1, Allocator.Persistent),
                spawnRate = 2f, speed = 3f
            };
        }

        public void Add(float2 from, float2 to, float height)
        {
            Complete();
            float2 line = to - from;
            float length = math.length(line);
            if (length <= 0f) throw new ArgumentException("A path segment needs two different points.");
            job.segments.Add(new PathSegment
            {
                from = new float3(from.x, height + 0.075f, from.y),
                to = new float3(to.x, height + 0.075f, to.y),
                direction = line / length, length = length
            });
        }

        public void Schedule(float dt)
        {
            Complete();
            job.dt = math.max(0f, dt);
            if (job.segments.Length > 0) handle = job.Schedule();
        }
        public void Complete() => handle.Complete();
        public void Clear()
        {
            Complete();
            job.segments.Clear();
            job.walkers.Clear();
            job.states.Clear();
            job.cooldown[0] = 0f;
        }
        public void Dispose()
        {
            Complete();
            if (!job.segments.IsCreated) return;
            job.segments.Dispose();
            job.walkers.Dispose();
            job.states.Dispose();
            job.cooldown.Dispose();
        }
    }
}
