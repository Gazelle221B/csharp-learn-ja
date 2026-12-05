using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public struct PathSegment
    {
        public float3 from, to;
        public float2 direction;
        public float length;
    }
    public struct Walker
    {
        public float3 position;
        public float2 direction;
    }
    public struct WalkerState
    {
        public int index;
        public float progress;
    }

    [BurstCompile(FloatPrecision.Standard, FloatMode.Fast)]
    public struct WalkersJob : IJob
    {
        [ReadOnly] public NativeList<PathSegment> segments;
        public NativeList<Walker> walkers;
        public NativeList<WalkerState> states;
        public NativeArray<float> cooldown;
        public float dt, spawnRate, speed;

        public void Execute()
        {
            if (segments.Length == 0) return;
            float remaining = cooldown[0] - spawnRate * dt;
            for (int i = 0; i < states.Length; i++) remaining = UpdateWalker(i, remaining);
            if (remaining <= 0f)
            {
                states.Add(new WalkerState { index = 0, progress = -remaining / spawnRate });
                walkers.Add(default);
                remaining = UpdateWalker(states.Length - 1, remaining + 1f);
            }
            cooldown[0] = remaining;
        }

        float UpdateWalker(int i, float remaining)
        {
            WalkerState state = states[i];
            PathSegment segment = segments[state.index];
            state.progress += speed * dt;
            while (state.progress > segment.length)
            {
                state.progress -= segment.length;
                if (++state.index >= segments.Length)
                {
                    state.index = 0;
                    state.progress = speed * (-remaining / spawnRate);
                    remaining += 1f;
                }
                segment = segments[state.index];
            }
            states[i] = state;
            walkers[i] = new Walker
            {
                position = math.lerp(segment.from, segment.to, math.max(0f, state.progress) / segment.length),
                direction = segment.direction
            };
            return remaining;
        }
    }
}
