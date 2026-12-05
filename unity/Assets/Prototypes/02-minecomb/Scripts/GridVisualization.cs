using System;
using Unity.Burst;
using Unity.Collections;
using Unity.Collections.LowLevel.Unsafe;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.Prototypes.Minecomb
{
    public sealed class GridVisualization : IDisposable
    {
        public const int BlockColumns = 5, BlockRows = 7, BlocksPerCell = 35;
        readonly Grid grid;
        NativeArray<float3> positions, colors, ripples;
        readonly GraphicsBuffer positionBuffer, colorBuffer;
        readonly Material material;
        readonly Mesh mesh;
        int rippleCount;

        public GridVisualization(Grid grid)
        {
            this.grid = grid;
            int count = grid.CellCount * BlocksPerCell;
            positions = new NativeArray<float3>(count, Allocator.Persistent);
            colors = new NativeArray<float3>(count, Allocator.Persistent);
            ripples = new NativeArray<float3>(10, Allocator.Persistent);
            positionBuffer = new GraphicsBuffer(GraphicsBuffer.Target.Structured, count, 12);
            colorBuffer = new GraphicsBuffer(GraphicsBuffer.Target.Structured, count, 12);
            material = new Material(Resources.Load<Shader>("MinecombBlocks"));
            material.SetBuffer("_Positions", positionBuffer);
            material.SetBuffer("_Colors", colorBuffer);
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            mesh = cube.GetComponent<MeshFilter>().sharedMesh;
            UnityEngine.Object.Destroy(cube);
        }

        public static Vector3 CellPosition(Grid grid, int index)
        {
            int row = index / grid.Columns, column = index % grid.Columns;
            return new Vector3((column - (grid.Columns - 1) * 0.5f) * 6f, 0f,
                (row - (grid.Rows - 1) * 0.5f - (column & 1) * 0.5f + 0.25f) * 8f);
        }

        public static bool TryGetHitCell(Grid grid, Ray ray, out int index)
        {
            index = -1;
            if (Mathf.Abs(ray.direction.y) < 0.000001f) return false;
            float distance = -ray.origin.y / ray.direction.y;
            if (distance < 0f) return false;
            Vector3 p = ray.GetPoint(distance);
            float x = (p.x + BlockColumns / 2 + 1.5f) / 6f + (grid.Columns - 1) * 0.5f;
            int column = Mathf.FloorToInt(x);
            float z = (p.z + BlockRows / 2f + 1.5f) / 8f
                + (grid.Rows - 1) * 0.5f + (column & 1) * 0.5f - 0.25f;
            int row = Mathf.FloorToInt(z);
            return grid.TryGetIndex(row, column, out index) && x - column > 1f / 6f && z - row > 1f / 8f;
        }

        public void AddRipple(Vector3 position)
        {
            if (rippleCount < ripples.Length) ripples[rippleCount++] = new float3(position.x, position.z, 0f);
        }

        public static float RippleHeight(float distance, float age)
        {
            float d = 50f * age - distance;
            return d > 0f && d < 10f ? (1f - math.cos(d * 2f * math.PI / 10f)) * (1f - age * age) : 0f;
        }

        public void Refresh()
        {
            new UpdateVisualizationJob { Grid = grid, Positions = positions, Colors = colors,
                Ripples = ripples, RippleCount = rippleCount }.ScheduleParallel(grid.CellCount, grid.Columns, default).Complete();
            positionBuffer.SetData(positions);
            colorBuffer.SetData(colors);
        }

        public void Draw(float deltaTime, int selectedIndex)
        {
            if (rippleCount > 0)
            {
                for (int i = 0; i < rippleCount; i++)
                {
                    float3 ripple = ripples[i];
                    if (ripple.z < 1f)
                    {
                        ripple.z = Mathf.Min(1f, ripple.z + deltaTime);
                        ripples[i] = ripple;
                    }
                    else ripples[i--] = ripples[--rippleCount];
                }
                Refresh();
            }
            material.SetInt("_SelectedCell", selectedIndex);
            var parameters = new RenderParams(material)
            {
                worldBounds = new Bounds(Vector3.zero, new Vector3(grid.Columns * 6f + 4f, 24f, grid.Rows * 8f + 12f)),
                shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false
            };
            Graphics.RenderMeshPrimitives(parameters, mesh, 0, positions.Length);
        }

        public void Dispose()
        {
            positions.Dispose();
            colors.Dispose();
            ripples.Dispose();
            positionBuffer.Dispose();
            colorBuffer.Dispose();
            UnityEngine.Object.Destroy(material);
        }
    }

    [BurstCompile]
    struct UpdateVisualizationJob : IJobFor
    {
        [ReadOnly] public Grid Grid;
        [NativeDisableParallelForRestriction] public NativeArray<float3> Positions, Colors;
        [ReadOnly] public NativeArray<float3> Ripples;
        public int RippleCount;

        static readonly ulong[] Symbols =
        {
            0b00000_01110_01010_01010_01010_01110_00000,
            0b00000_00100_00110_00100_00100_01110_00000,
            0b00000_01110_01000_01110_00010_01110_00000,
            0b00000_01110_01000_01110_01000_01110_00000,
            0b00000_01010_01010_01110_01000_01000_00000,
            0b00000_01110_00010_01110_01000_01110_00000,
            0b00000_01110_00010_01110_01010_01110_00000,
            0b00000_10001_01010_00100_01010_10001_00000,
            0b00000_00000_00100_01110_00100_00000_00000,
            0b11111_11111_11011_10001_11011_11111_11111,
            0b00000_01110_01010_01000_00100_00000_00100,
            0
        };

        static readonly float3[] SymbolColors =
        {
            new float3(1f), new float3(0f, 0f, 1f), new float3(0f, 2f, 2f),
            new float3(0f, 5f, 0f), new float3(10f, 10f, 0f), new float3(20f, 0f, 0f),
            new float3(20f, 0f, 20f), new float3(30f, 0f, 30f), new float3(1f, 0f, 0f),
            new float3(50f, 0f, 50f), new float3(0.25f), new float3(0f)
        };

        public static int SymbolIndex(CellState state)
        {
            if ((state & CellState.Revealed) != 0)
            {
                if ((state & CellState.Mine) != 0) return 7;
                if ((state & CellState.MarkedSure) != 0) return 9;
                return (int)state & 7;
            }
            if ((state & CellState.MarkedSure) != 0) return 8;
            return (state & CellState.MarkedUnsure) != 0 ? 10 : 11;
        }

        public void Execute(int index)
        {
            int symbol = SymbolIndex(Grid[index]);
            int row = index / Grid.Columns, column = index % Grid.Columns;
            float3 center = new float3((column - (Grid.Columns - 1) * 0.5f) * 6f, 0f,
                (row - (Grid.Rows - 1) * 0.5f - (column & 1) * 0.5f + 0.25f) * 8f);
            for (int block = 0; block < GridVisualization.BlocksPerCell; block++)
            {
                float3 position = center + new float3(block % 5 - 2, 0f, block / 5 - 3);
                bool raised = (Symbols[symbol] & (1UL << block)) != 0;
                float ripple = 0f;
                for (int i = 0; i < RippleCount; i++)
                {
                    ripple += GridVisualization.RippleHeight(math.distance(position.xz, Ripples[i].xy), Ripples[i].z);
                }
                position.y = (raised ? 0.5f : 0f) - 0.5f * ripple;
                Positions[index * 35 + block] = position;
                Colors[index * 35 + block] = (raised ? SymbolColors[symbol] : new float3(0.5f)) * (1f - 0.05f * ripple);
            }
        }
    }
}
