using System;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearn.Prototypes.Maze2
{
    [Flags]
    public enum MazeFlags
    {
        Empty = 0, N = 1, E = 2, S = 4, W = 8,
        Straight = 15, NE = 16, SE = 32, SW = 64, NW = 128
    }

    public struct Maze : IDisposable
    {
        [NativeDisableParallelForRestriction] public NativeArray<MazeFlags> Cells;
        public int2 Size;
        public int Length => Cells.Length;
        public bool IsCreated => Cells.IsCreated;
        public Maze(int2 size)
        {
            Size = size;
            Cells = new NativeArray<MazeFlags>(size.x * size.y, Allocator.Persistent);
        }
        public MazeFlags this[int index] { get => Cells[index]; set => Cells[index] = value; }
        public int Index(int2 p) => p.y * Size.x + p.x;
        public int2 Coordinates(int i) => new int2(i % Size.x, i / Size.x);
        public Vector3 Position(int i, float y = 0f)
        {
            int2 p = Coordinates(i);
            return new Vector3(2f * p.x + 1f - Size.x, y, 2f * p.y + 1f - Size.y);
        }
        public int WorldIndex(Vector3 p) => Index(math.clamp(
            (int2)math.floor(new float2(p.x + Size.x, p.z + Size.y) * 0.5f), 0, Size - 1));
        public int Neighbor(int i, int direction)
        {
            int2 p = Coordinates(i);
            int2 offset = direction == 0 ? new int2(0, 1) : direction == 1 ? new int2(1, 0)
                : direction == 2 ? new int2(0, -1) : new int2(-1, 0);
            p += offset;
            return math.any(p < 0) || math.any(p >= Size) ? -1 : Index(p);
        }
        public void Open(int i, int direction)
        {
            int j = Neighbor(i, direction);
            if (j < 0) return;
            Cells[i] |= (MazeFlags)(1 << direction);
            Cells[j] |= (MazeFlags)(1 << ((direction + 2) % 4));
        }
        public void Dispose() { if (Cells.IsCreated) Cells.Dispose(); }
    }
}
