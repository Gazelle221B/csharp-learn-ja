using System;
using Unity.Mathematics;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class Grid
    {
        public struct Position
        {
            public int row, column, anchor;
            public Position(int row, int column, int anchor)
            { this.row = row; this.column = column; this.anchor = anchor; }
        }

        public struct Connection
        {
            public int a, b, owner;
            public bool visited;
        }

        public const float TileSize = 6.7f;
        public static readonly float2[] AnchorOffsets =
        {
            new float2(-1, 3), new float2(1, 3),
            new float2(3, 1), new float2(3, -1),
            new float2(1, -3), new float2(-1, -3),
            new float2(-3, -1), new float2(-3, 1)
        };
        readonly bool[] created;
        readonly Connection[] connections;
        Unity.Mathematics.Random random;
        public int Columns { get; }
        public int Rows { get; }
        public int TileCount { get; private set; }

        public Grid(int columns = 9, int rows = 5)
        {
            Columns = math.max(1, columns);
            Rows = math.max(1, rows);
            created = new bool[Columns * Rows];
            connections = new Connection[created.Length * 4];
            StartNewGame(1);
        }

        public void StartNewGame(uint seed)
        {
            Array.Clear(created, 0, created.Length);
            Array.Clear(connections, 0, connections.Length);
            TileCount = 0;
            random = new Unity.Mathematics.Random(seed == 0 ? 1u : seed);
        }

        public bool Contains(Position p) =>
            p.column >= 0 && p.column < Columns && p.row >= 0 && p.row < Rows;
        public bool IsTileCreated(Position p) => Contains(p) && created[p.row * Columns + p.column];
        public Connection GetConnection(Position p, int connection) =>
            connections[(p.row * Columns + p.column) * 4 + connection];
        public float2 GetTileCenter(Position p) => new float2(
            p.column - Columns * 0.5f + 0.5f, p.row - Rows * 0.5f + 0.5f
        ) * TileSize;
        public static float BridgeHeight(int connection) => (1.5f - connection) * 0.2f;

        public Position GetStartPosition(int direction) => direction switch
        {
            0 => new Position(Rows - 1, Columns / 2, random.NextInt(0, 2)),
            1 => new Position(Rows / 2, Columns - 1, random.NextInt(2, 4)),
            2 => new Position(0, Columns / 2, random.NextInt(4, 6)),
            _ => new Position(Rows / 2, 0, random.NextInt(6, 8))
        };

        public void CreateTile(Position p)
        {
            if (IsTileCreated(p)) throw new InvalidOperationException("A tile already occupies this cell.");
            Span<int> anchors = stackalloc int[] { 0, 1, 2, 3, 4, 5, 6, 7 };
            int available = 8;
            Span<int> pairs = stackalloc int[8];
            for (int i = 0; i < pairs.Length; i++)
            {
                int selected = random.NextInt(available--);
                pairs[i] = anchors[selected];
                anchors[selected] = anchors[available];
            }
            SetTile(p, pairs);
        }

        // 同じ配置を図解とテストの両方へ渡し、番号の対応を確かめます。
        public void SetTile(Position p, params int[] pairs) => SetTile(p, (ReadOnlySpan<int>)pairs);

        void SetTile(Position p, ReadOnlySpan<int> pairs)
        {
            if (!Contains(p) || pairs.Length != 8) throw new ArgumentException("A tile needs eight anchors inside the board.");
            int mask = 0;
            foreach (int anchor in pairs)
            {
                if (anchor < 0 || anchor > 7 || (mask & (1 << anchor)) != 0)
                    throw new ArgumentException("Each anchor must occur exactly once.");
                mask |= 1 << anchor;
            }
            int index = p.row * Columns + p.column;
            if (!created[index]) TileCount++;
            created[index] = true;
            for (int i = 0; i < 4; i++)
                connections[index * 4 + i] = new Connection { a = pairs[i * 2], b = pairs[i * 2 + 1], owner = -1 };
        }

        public void RotateTile(Position p, bool clockwise)
        {
            int first = (p.row * Columns + p.column) * 4;
            int step = clockwise ? 1 : 7;
            for (int i = 0; i < 4; i++)
            {
                Connection c = connections[first + i];
                c.a = (c.a + step) % 8;
                c.b = (c.b + step) % 8;
                connections[first + i] = c;
            }
        }

        public bool TryMoveThroughTile(ref Position p, Path path, int player)
        {
            int first = (p.row * Columns + p.column) * 4;
            for (int i = 0; i < 4; i++)
            {
                Connection c = connections[first + i];
                if (c.a != p.anchor && c.b != p.anchor) continue;
                if (c.visited) return false;
                c.visited = true;
                c.owner = player;
                connections[first + i] = c;
                int exit = c.a == p.anchor ? c.b : c.a;
                float2 center = GetTileCenter(p);
                path.Add(center + AnchorOffsets[p.anchor], center + AnchorOffsets[exit], BridgeHeight(i));
                p.anchor = exit;
                return StepToAdjacentTile(ref p);
            }
            throw new InvalidOperationException("The entry anchor has no bridge.");
        }

        public bool StepToAdjacentTile(ref Position p)
        {
            int exit = p.anchor;
            if (exit < 2) { p.row++; p.anchor = 5 - exit; }
            else if (exit < 4) { p.column++; p.anchor = 9 - exit; }
            else if (exit < 6) { p.row--; p.anchor = 5 - exit; }
            else { p.column--; p.anchor = 9 - exit; }
            return Contains(p);
        }
    }
}
