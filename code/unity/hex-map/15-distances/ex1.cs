ShowDistance(3, 4, 7, 4);
ShowDistance(7, 4, 3, 4);
ShowDistance(0, 4, 4, 1);
ShowDistance(3, 0, 1, 5);
ShowDistance(1, 0, 4, 2);
ShowDistance(2, 3, 2, 3);

// . は平地、数字は標高、~ は水中。上の行ほど奥にある
string[] map =
{
    ". . . . . . .",
    ". . . ~ . . .",
    ". . . ~ . . .",
    ". . . ~ 2 1 .",
    "3 . . . . . ."
};
HexGrid grid = new HexGrid(map);
grid.FindStepsTo(grid.GetCell(1, 2));
grid.Show("列1 行2 から");
grid.FindStepsTo(grid.GetCell(4, 1));
grid.Show("列4 行1 から");
grid.FindStepsTo(grid.GetCell(0, 0));
grid.Show("列0 行0 から");

static void ShowDistance(int column1, int row1, int column2, int row2)
{
    var a = HexCoordinates.FromOffsetCoordinates(column1, row1);
    var b = HexCoordinates.FromOffsetCoordinates(column2, row2);
    Print($"({a.X}, {a.Y}, {a.Z}) から");
    Print($" ({b.X}, {b.Y}, {b.Z}) {a.DistanceTo(b)}歩");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

struct HexCoordinates
{
    public int X, Z;
    public int Y => -X - Z;

    public HexCoordinates(int x, int z)
    {
        X = x;
        Z = z;
    }

    public static HexCoordinates FromOffsetCoordinates(int column, int row) =>
        new HexCoordinates(column - row / 2, row);

    public int DistanceTo(HexCoordinates other)
    {
        return (Math.Abs(X - other.X) + Math.Abs(Y - other.Y)
            + Math.Abs(Z - other.Z)) / 2;
    }
}

enum HexDirection { NE, E, SE, SW, W, NW }

class HexCell
{
    public int Column, Row, Elevation, WaterLevel;
    public int Distance = int.MaxValue;
    public bool IsUnderwater => WaterLevel > Elevation;
}

class HexGrid
{
    readonly int width, height;
    readonly HexCell[] cells;

    public HexGrid(string[] map)
    {
        height = map.Length;
        width = map[0].Split(' ').Length;
        cells = new HexCell[width * height];
        for (int i = 0; i < cells.Length; i++)
        {
            int column = i % width, row = i / width;
            char mark = map[height - 1 - row].Split(' ')[column][0];
            cells[i] = new HexCell { Column = column, Row = row };
            if (mark == '~') cells[i].WaterLevel = 1;
            else if (mark != '.') cells[i].Elevation = mark - '0';
        }
    }

    public HexCell GetCell(int column, int row)
    {
        if (column < 0 || column >= width || row < 0 || row >= height)
            return null;
        return cells[column + row * width];
    }

    // 隣のセルを返す。盤の外なら null
    HexCell GetNeighbor(HexCell cell, HexDirection direction)
    {
        int odd = cell.Row & 1;
        var (column, row) = direction switch
        {
            HexDirection.NE => (odd, 1),
            HexDirection.E => (1, 0),
            HexDirection.SE => (odd, -1),
            HexDirection.SW => (odd - 1, -1),
            HexDirection.W => (-1, 0),
            _ => (odd - 1, 1)
        };
        return GetCell(cell.Column + column, cell.Row + row);
    }

    public void FindStepsTo(HexCell start)
    {
        foreach (HexCell cell in cells) cell.Distance = int.MaxValue;
        Queue<HexCell> frontier = new Queue<HexCell>();
        start.Distance = 0;
        frontier.Enqueue(start);
        while (frontier.Count > 0)
        {
            HexCell current = frontier.Dequeue();
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || neighbor.Distance != int.MaxValue)
                    continue;
                if (neighbor.IsUnderwater
                    || Math.Abs(neighbor.Elevation - current.Elevation) > 1)
                    continue;
                neighbor.Distance = current.Distance + 1;
                frontier.Enqueue(neighbor);
            }
        }
    }

    public void Show(string name)
    {
        Console.WriteLine($"[{name}]");
        for (int row = height - 1; row >= 0; row--)
        {
            // 奇数行は、右へずらして表示する
            string line = row % 2 == 0 ? "" : " ";
            for (int column = 0; column < width; column++)
            {
                int distance = GetCell(column, row).Distance;
                line += distance == int.MaxValue ? " -" : " " + distance;
            }
            Console.WriteLine(line);
        }
    }
}
