using System;
using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearn.Prototypes.Minecomb
{
    [Flags]
    public enum CellState
    {
        Zero, One, Two, Three, Four, Five, Six,
        Mine = 8, Revealed = 16, MarkedSure = 32, MarkedUnsure = 64,
        Marked = MarkedSure | MarkedUnsure
    }

    public struct Grid : IDisposable
    {
        public NativeArray<CellState> States;
        public NativeArray<int> RevealedCount;
        public int Rows, Columns;
        public int CellCount => Rows * Columns;
        public int HiddenCellCount => CellCount - RevealedCount[0];
        public bool IsCreated => States.IsCreated;
        public CellState this[int index] { get => States[index]; set => States[index] = value; }

        public Grid(int rows, int columns)
        {
            Rows = Mathf.Max(1, rows);
            Columns = Mathf.Max(1, columns);
            States = new NativeArray<CellState>(Rows * Columns, Allocator.Persistent);
            RevealedCount = new NativeArray<int>(1, Allocator.Persistent);
        }

        public bool TryGetIndex(int row, int column, out int index)
        {
            bool valid = row >= 0 && row < Rows && column >= 0 && column < Columns;
            index = valid ? row * Columns + column : -1;
            return valid;
        }

        public int2 Neighbor(int index, int direction)
        {
            int row = index / Columns, column = index % Columns;
            int offset = (column & 1) == 0 ? 1 : -1;
            switch (direction)
            {
                case 0: return new int2(row - 1, column);
                case 1: return new int2(row + 1, column);
                case 2: return new int2(row, column - 1);
                case 3: return new int2(row, column + 1);
                case 4: return new int2(row + offset, column - 1);
                default: return new int2(row + offset, column + 1);
            }
        }

        public void PlaceMines(int mines, uint seed) => new PlaceMinesJob
        {
            Grid = this, Mines = Mathf.Clamp(mines, 0, CellCount), Seed = seed == 0 ? 1u : seed
        }.Schedule().Complete();

        // 決めた盤面でも、通常のゲームと同じ隣接数を使います。
        public void SetMines(params int[] indices)
        {
            for (int i = 0; i < CellCount; i++) States[i] = CellState.Zero;
            RevealedCount[0] = 0;
            foreach (int index in indices) SetMine(index);
        }

        public void SetMine(int index)
        {
            if ((States[index] & CellState.Mine) != 0) return;
            States[index] |= CellState.Mine;
            for (int direction = 0; direction < 6; direction++)
            {
                int2 neighbor = Neighbor(index, direction);
                if (TryGetIndex(neighbor.x, neighbor.y, out int next)) States[next] += 1;
            }
        }

        public void Reveal(int index) => new RevealRegionJob { Grid = this, Start = index }.Schedule().Complete();

        public void RevealMinesAndMistakes()
        {
            for (int i = 0; i < CellCount; i++)
                if ((States[i] & (CellState.Mine | CellState.MarkedSure)) != 0)
                    States[i] |= CellState.Revealed;
        }

        public void Dispose()
        {
            if (States.IsCreated) States.Dispose();
            if (RevealedCount.IsCreated) RevealedCount.Dispose();
        }
    }

    [BurstCompile]
    struct PlaceMinesJob : IJob
    {
        public Grid Grid;
        public int Mines;
        public uint Seed;

        public void Execute()
        {
            Grid.RevealedCount[0] = 0;
            var candidates = new NativeArray<int>(Grid.CellCount, Allocator.Temp);
            for (int i = 0; i < Grid.CellCount; i++)
            {
                Grid[i] = CellState.Zero;
                candidates[i] = i;
            }
            var random = new Unity.Mathematics.Random(Seed);
            int remaining = Grid.CellCount;
            for (int mine = 0; mine < Mines; mine++)
            {
                int candidate = random.NextInt(remaining--);
                Grid.SetMine(candidates[candidate]);
                candidates[candidate] = candidates[remaining];
            }
            candidates.Dispose();
        }
    }

    [BurstCompile]
    struct RevealRegionJob : IJob
    {
        public Grid Grid;
        public int Start;

        public void Execute()
        {
            using var stack = new NativeArray<int>(Grid.CellCount, Allocator.Temp);
            int count = 0;
            RevealCell(Start, stack, ref count);
            while (count > 0)
            {
                int index = stack[--count];
                for (int direction = 0; direction < 6; direction++)
                {
                    int2 neighbor = Grid.Neighbor(index, direction);
                    if (Grid.TryGetIndex(neighbor.x, neighbor.y, out int next))
                        RevealCell(next, stack, ref count);
                }
            }
        }

        void RevealCell(int index, NativeArray<int> stack, ref int count)
        {
            CellState state = Grid[index];
            if ((state & (CellState.Marked | CellState.Revealed)) != 0) return;
            if (state == CellState.Zero) stack[count++] = index;
            Grid[index] = state | CellState.Revealed;
            Grid.RevealedCount[0]++;
        }
    }
}
