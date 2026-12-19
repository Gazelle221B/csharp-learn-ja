// 番号は左手前から右へ進む。9 列 7 行。^ は見えない高台
string map = "";
HexGrid grid = new HexGrid(9, 7);
int border = 0;
foreach (HexCell cell in grid.Cells) if (!cell.Explorable) border++;
Console.WriteLine($"内側 {63 - border} 外周 {border}");

grid.AddUnit(29);
grid.LateUpdate();
Show("平らな盤");
// 尾根を三つのセルで作る
foreach (int i in new[] { 22, 31, 40 }) grid.Cells[i].Elevation = 3;
Console.WriteLine($"数え直す前 {grid.Cells[31].VisibilityCount}");
grid.LateUpdate();
Show("尾根を作る");
grid.Cells[29].Elevation = 2;
grid.LateUpdate();
Show("駒の足元を 2 に");
grid.Cells[31].Elevation = 1;
grid.LateUpdate();
Show("中央を 1 に");

// 地面が 1 なので、水位 1 では視界の高さが変わらない
grid.Cells[31].WaterLevel = 1;
grid.LateUpdate();
Show("中央の水位を 1 に");
grid.Cells[31].WaterLevel = 4;
grid.LateUpdate();
Show("中央の水位を 4 に");
// 水面の下で、地面だけを上げる
grid.Cells[31].Elevation = 3;
grid.LateUpdate();
Show("水中の地面を 3 に");
grid.AddUnit(33);
grid.LateUpdate();
Show("裏側にも駒を置く");
grid.Cells[31].Elevation = 0;
grid.Cells[31].WaterLevel = 0;
grid.LateUpdate();
Show("中央を平らに戻す");

// 外周の駒。自分のセルも、見えるセルに入らない
grid = new HexGrid(9, 7);
grid.AddUnit(0);
grid.LateUpdate();
Show("角に駒を置く");

// @ は駒、o は見える、^ は見えない高台、- は前に見た、. は未探索
void Show(string name)
{
    int visible = 0, explored = 0, total = 0;
    string lines = "";
    for (int row = 6; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < 9; column++)
        {
            HexCell cell = grid.Cells[column + row * 9];
            if (cell.IsVisible) visible++;
            if (cell.IsExplored) explored++;
            total += cell.VisibilityCount;
            line += grid.HasUnit(cell) ? "@ " : cell.IsVisible ? "o " :
                cell.ViewElevation >= 3 ? "^ " : cell.IsExplored ? "- " : ". ";
        }
        lines += "\n" + line.TrimEnd();
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine($"見{visible} 知{explored} 人数{total}");
    Console.Write($"数え直し {grid.Resets}回");
    // 見え方が前と同じなら、盤を省く
    Console.WriteLine(lines == map ? "" : lines);
    map = lines;
}

class HexCell
{
    readonly HexGrid grid;
    int elevation, waterLevel;
    bool explored;
    public int Index, Column, Row, VisibilityCount;
    // 外周ではないセル。外周のセルは、いつも未探索にする
    public bool Explorable;
    public bool IsVisible => VisibilityCount > 0 && Explorable;
    public bool IsExplored => explored && Explorable;

    public HexCell(HexGrid grid) => this.grid = grid;

    public int ViewElevation => Math.Max(elevation, waterLevel);

    public int Elevation
    {
        get => elevation;
        set
        {
            int before = ViewElevation;
            elevation = value;
            if (ViewElevation != before) grid.NeedsVisibilityReset = true;
        }
    }

    public int WaterLevel
    {
        get => waterLevel;
        set
        {
            int before = ViewElevation;
            waterLevel = value;
            if (ViewElevation != before) grid.NeedsVisibilityReset = true;
        }
    }

    public void IncreaseVisibility()
    {
        VisibilityCount++;
        explored = true;
    }

    public int DistanceTo(HexCell other)
    {
        int x = Column - Row / 2 - (other.Column - other.Row / 2);
        int z = Row - other.Row;
        return (Math.Abs(x) + Math.Abs(x + z) + Math.Abs(z)) / 2;
    }
}

class HexGrid
{
    const int VisionRange = 3;
    readonly int width, height;
    readonly List<HexCell> units = new List<HexCell>();
    public readonly HexCell[] Cells;
    public bool NeedsVisibilityReset;
    public int Resets;

    public HexGrid(int width, int height)
    {
        this.width = width;
        this.height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
        {
            int column = i % width, row = i / width;
            Cells[i] = new HexCell(this)
                { Index = i, Column = column, Row = row };
            Cells[i].Explorable = column > 0 && column < width - 1 &&
                row > 0 && row < height - 1;
        }
    }

    public bool HasUnit(HexCell cell) => units.Contains(cell);

    public void AddUnit(int index)
    {
        units.Add(Cells[index]);
        AddVision(Cells[index]);
    }

    void AddVision(HexCell origin)
    {
        foreach (HexCell cell in GetVisibleCells(origin))
            cell.IncreaseVisibility();
    }

    // 一度の画面更新で、一回だけ数え直す
    public void LateUpdate()
    {
        if (!NeedsVisibilityReset) return;
        NeedsVisibilityReset = false;
        Resets++;
        foreach (HexCell cell in Cells) cell.VisibilityCount = 0;
        foreach (HexCell unit in units) AddVision(unit);
    }

    List<HexCell> GetVisibleCells(HexCell origin)
    {
        List<HexCell> visible = new List<HexCell>();
        Dictionary<HexCell, int> distances = new Dictionary<HexCell, int>();
        Queue<HexCell> frontier = new Queue<HexCell>();
        distances[origin] = 0;
        frontier.Enqueue(origin);
        while (frontier.Count > 0)
        {
            HexCell current = frontier.Dequeue();
            if (current.Explorable) visible.Add(current);
            for (int d = 0; d < 6; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || distances.ContainsKey(neighbor))
                    continue;
                int distance = distances[current] + 1;
                if (!neighbor.Explorable) continue;
                int limit = VisionRange + origin.ViewElevation;
                if (distance + neighbor.ViewElevation > limit) continue;
                if (distance > origin.DistanceTo(neighbor)) continue;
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
