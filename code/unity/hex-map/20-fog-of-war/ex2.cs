HexGrid grid = new HexGrid(9, 7);
Count("中央 31", 31, 3);
Count("左手前 0", 0, 3);
Count("右奥 62", 62, 3);
Count("左端 27", 27, 2);
Count("その場だけ", 31, 0);

HexUnit red = new HexUnit(grid, 3, 10), blue = new HexUnit(grid, 2, 15);
Show("二体を置く");
Console.WriteLine("[赤が動く]");
red.Travel(10, 19, 20, 21, 22);
// 進んだ区間の数と、視界の中心にしたセル。負の値は、向き直りの途中
foreach (float progress in new[] { -0.5f, 0, 0.75f, 1.25f, 3.5f, 4.5f, 5 })
{
    red.Advance(progress);
    Console.WriteLine(FormattableString.Invariant(
        $"{progress} 中心 {string.Join(" ", red.VisionLog)}"));
}
Show("赤が着いた");
blue.SetVisionLocation(grid.Cells[15]);
Total("同じ場所へ置き直す");
blue.SetVisionLocation(null);
Total("青を取り除く");
blue.SetVisionLocation(grid.Cells[62]);
Total("青を右奥へ置く");
red.SetVisionLocation(null);
blue.SetVisionLocation(null);
Total("どちらもいない");

// 中心から 0 歩、1 歩、2 歩…のセルを数える
void Count(string name, int index, int range)
{
    HexCell origin = grid.Cells[index];
    List<HexCell> visible = grid.GetVisibleCells(origin, range);
    int[] counts = new int[range + 1];
    foreach (HexCell cell in visible) counts[origin.DistanceTo(cell)]++;
    Console.WriteLine($"[{name} {range}歩]");
    Console.WriteLine($"{string.Join("+", counts)}={visible.Count}");
}

void Show(string name)
{
    Total(name);
    for (int row = 6; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < 9; column++)
            line += grid.Cells[column + row * 9].VisibilityCount + " ";
        Console.WriteLine(line.TrimEnd());
    }
}

void Total(string name)
{
    int visible = 0, total = 0;
    foreach (HexCell cell in grid.Cells)
    {
        if (cell.VisibilityCount > 0) visible++;
        total += cell.VisibilityCount;
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"見えるセル {visible} 合計 {total}");
}

class HexCell
{
    public int Index, Column, Row;
    public int VisibilityCount;

    public int DistanceTo(HexCell other)
    {
        int x = Column - Row / 2 - (other.Column - other.Row / 2);
        int z = Row - other.Row;
        return (Math.Abs(x) + Math.Abs(x + z) + Math.Abs(z)) / 2;
    }
}

class HexUnit
{
    readonly HexGrid grid;
    readonly int visionRange;
    HexCell visionLocation;
    int[] pathToTravel;
    int travelCellIndex;
    // 視界の中心にしたセルの番号を、順に残す
    public readonly List<int> VisionLog = new List<int>();

    public HexUnit(HexGrid grid, int visionRange, int index)
    {
        this.grid = grid;
        this.visionRange = visionRange;
        SetVisionLocation(grid.Cells[index]);
    }

    // 視界の中心を替える。null なら、どこも見ない
    public void SetVisionLocation(HexCell cell)
    {
        if (visionLocation == cell) return;
        if (visionLocation != null) AddVisibility(visionLocation, -1);
        visionLocation = cell;
        if (visionLocation != null) AddVisibility(visionLocation, 1);
        if (cell != null) VisionLog.Add(cell.Index);
    }

    void AddVisibility(HexCell origin, int amount)
    {
        foreach (HexCell cell in grid.GetVisibleCells(origin, visionRange))
            cell.VisibilityCount += amount;
    }

    public void Travel(params int[] path)
    {
        pathToTravel = path;
        travelCellIndex = 0;
        VisionLog.Clear();
        VisionLog.Add(path[0]);
    }

    // progress は、進んだ区間の数。1.5 なら、二つ目の区間の真ん中
    public void Advance(float progress)
    {
        if (progress < 0) return;
        int last = Math.Min((int)progress + 1, pathToTravel.Length - 1);
        while (travelCellIndex < last)
        {
            travelCellIndex++;
            SetVisionLocation(grid.Cells[pathToTravel[travelCellIndex]]);
        }
    }
}

class HexGrid
{
    readonly int width, height;
    public readonly HexCell[] Cells;

    public HexGrid(int width, int height)
    {
        this.width = width;
        this.height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
            Cells[i] = new HexCell
                { Index = i, Column = i % width, Row = i / width };
    }

    // 中心から range 歩までのセル。地形の費用は使わず、いつも一歩は 1
    public List<HexCell> GetVisibleCells(HexCell origin, int range)
    {
        List<HexCell> visible = new List<HexCell>();
        // 移動の探索とは別に、視界の歩数だけをここへ書く
        Dictionary<HexCell, int> distances = new Dictionary<HexCell, int>();
        Queue<HexCell> frontier = new Queue<HexCell>();
        distances[origin] = 0;
        frontier.Enqueue(origin);
        while (frontier.Count > 0)
        {
            HexCell current = frontier.Dequeue();
            visible.Add(current);
            for (int d = 0; d < 6; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || distances.ContainsKey(neighbor))
                    continue;
                int distance = distances[current] + 1;
                if (distance > range) continue;
                distances[neighbor] = distance;
                frontier.Enqueue(neighbor);
            }
        }
        return visible;
    }

    // 方角は 0 から NE、E、SE、SW、W、NW の順。盤の外なら null
    HexCell GetNeighbor(HexCell cell, int direction)
    {
        int odd = cell.Row & 1;
        var (column, row) = direction switch
        {
            0 => (odd, 1),
            1 => (1, 0),
            2 => (odd, -1),
            3 => (odd - 1, -1),
            4 => (-1, 0),
            _ => (odd - 1, 1)
        };
        column += cell.Column;
        row += cell.Row;
        if (column < 0 || column >= width || row < 0 || row >= height)
            return null;
        return Cells[column + row * width];
    }
}
