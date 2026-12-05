using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;

namespace CSharpLearn.Prototypes.Maze2
{
    [BurstCompile]
    public struct GenerateMazeJob : IJob
    {
        public Maze Maze;
        public uint Seed;
        public float PickLastProbability, OpenDeadEndProbability, OpenArbitraryProbability;
        public void Execute()
        {
            for (int i = 0; i < Maze.Length; i++) Maze[i] = MazeFlags.Empty;
            var random = new Unity.Mathematics.Random(Seed == 0 ? 1u : Seed);
            var active = new NativeArray<int>(Maze.Length, Allocator.Temp);
            var directions = new NativeArray<int>(4, Allocator.Temp);
            int first = 0, last = 0;
            active[0] = random.NextInt(Maze.Length);
            while (first <= last)
            {
                bool pickLast = random.NextFloat() < PickLastProbability;
                int slot = pickLast ? last : random.NextInt(first, last + 1);
                int cell = active[slot];
                int count = 0;
                // 原文と同じ候補順にして、種を固定した迷路を再現します。
                for (int k = 0; k < 4; k++)
                {
                    int d = k == 0 ? 1 : k == 1 ? 3 : k == 2 ? 0 : 2;
                    int neighbor = Maze.Neighbor(cell, d);
                    if (neighbor >= 0 && Maze[neighbor] == MazeFlags.Empty) directions[count++] = d;
                }
                if (count <= 1)
                {
                    if (pickLast) last--;
                    else active[slot] = active[first++];
                }
                if (count > 0)
                {
                    int d = directions[random.NextInt(count)];
                    int next = Maze.Neighbor(cell, d);
                    Maze.Open(cell, d);
                    active[++last] = next;
                }
            }
            for (int i = 0; i < Maze.Length; i++)
            {
                int bits = (int)Maze[i];
                if (OpenDeadEndProbability <= 0 || bits == 0 || (bits & (bits - 1)) != 0
                    || random.NextFloat() >= OpenDeadEndProbability) continue;
                int count = 0;
                for (int k = 0; k < 4; k++)
                {
                    int d = k == 0 ? 1 : k == 1 ? 3 : k == 2 ? 0 : 2;
                    if (Maze.Neighbor(i, d) >= 0 && (bits & (1 << d)) == 0) directions[count++] = d;
                }
                if (count > 0) Maze.Open(i, directions[random.NextInt(count)]);
            }
            if (OpenArbitraryProbability > 0)
            {
                for (int i = 0; i < Maze.Length; i++)
                {
                    if (Maze.Neighbor(i, 3) >= 0 && random.NextFloat() < OpenArbitraryProbability) Maze.Open(i, 3);
                    if (Maze.Neighbor(i, 2) >= 0 && random.NextFloat() < OpenArbitraryProbability) Maze.Open(i, 2);
                }
            }
            directions.Dispose();
            active.Dispose();
        }
    }

    [BurstCompile]
    public struct FindDiagonalPassagesJob : IJob
    {
        public Maze Maze;
        public void Execute()
        {
            for (int i = 0; i < Maze.Length; i++)
            {
                MazeFlags cell = Maze[i] & MazeFlags.Straight;
                int x = Maze.Size.x;
                if ((cell & (MazeFlags.N | MazeFlags.E)) == (MazeFlags.N | MazeFlags.E)
                    && (Maze[i + x + 1] & (MazeFlags.S | MazeFlags.W)) == (MazeFlags.S | MazeFlags.W)) cell |= MazeFlags.NE;
                if ((cell & (MazeFlags.N | MazeFlags.W)) == (MazeFlags.N | MazeFlags.W)
                    && (Maze[i + x - 1] & (MazeFlags.S | MazeFlags.E)) == (MazeFlags.S | MazeFlags.E)) cell |= MazeFlags.NW;
                if ((cell & (MazeFlags.S | MazeFlags.E)) == (MazeFlags.S | MazeFlags.E)
                    && (Maze[i - x + 1] & (MazeFlags.N | MazeFlags.W)) == (MazeFlags.N | MazeFlags.W)) cell |= MazeFlags.SE;
                if ((cell & (MazeFlags.S | MazeFlags.W)) == (MazeFlags.S | MazeFlags.W)
                    && (Maze[i - x - 1] & (MazeFlags.N | MazeFlags.E)) == (MazeFlags.N | MazeFlags.E)) cell |= MazeFlags.SW;
                Maze[i] = cell;
            }
        }
    }

    [BurstCompile]
    public struct DisperseScentJob : IJobFor
    {
        [ReadOnly] public Maze Maze;
        [ReadOnly] public NativeArray<float> Old;
        public NativeArray<float> Next;
        public void Execute(int i)
        {
            float sum = 0f;
            int count = 0;
            for (int d = 0; d < 4; d++)
            {
                if ((Maze[i] & (MazeFlags)(1 << d)) == 0) continue;
                sum += Old[Maze.Neighbor(i, d)];
                count++;
            }
            Next[i] = (Old[i] + (sum - Old[i] * count) * 0.2f) * 0.5f;
        }
    }

    public sealed class Scent : System.IDisposable
    {
        NativeArray<float> current, next;
        float cooldown;
        public NativeArray<float> Current => current;
        public Scent(int length)
        {
            current = new NativeArray<float>(length, Allocator.Persistent);
            next = new NativeArray<float>(length, Allocator.Persistent);
        }
        public NativeArray<float> Disperse(Maze maze, int playerIndex, float deltaTime)
        {
            cooldown -= deltaTime;
            if (cooldown <= 0f)
            {
                cooldown += 0.1f;
                new DisperseScentJob { Maze = maze, Old = current, Next = next }
                    .ScheduleParallel(maze.Length, maze.Size.x, default).Complete();
                (current, next) = (next, current);
            }
            current[playerIndex] = 1f;
            return current;
        }
        public void Dispose()
        {
            if (current.IsCreated) current.Dispose();
            if (next.IsCreated) next.Dispose();
        }
    }
}
