HexGrid costs = new HexGrid(4, 3);
HexCell from = costs.GetCell(1, 1);
(from.Elevation, from.Plant) = (3, 3);
ShowCost("平地", c => { });
ShowCost("上り坂", c => c.Elevation = 4);
ShowCost("下り坂", c => c.Elevation = 2);
ShowCost("平地 建物2 畑1 植物3", c => (c.Urban, c.Farm, c.Plant) = (2, 1, 3));
ShowCost("上り坂 建物1 植物2", c => (c.Elevation, c.Urban, c.Plant) = (4, 1, 2));
ShowCost("上る崖", c => c.Elevation = 5);
ShowCost("下る崖", c => c.Elevation = 1);
ShowCost("水位と同じ標高", c => c.WaterLevel = 3);
ShowCost("水中", c => c.WaterLevel = 4);
ShowCost("壁の中へ", c => c.Walled = true);
from.Walled = true;
ShowCost("壁の外へ", c => { });
ShowCost("壁の中どうし", c => c.Walled = true);
from.Walled = false;
costs.AddRoad(from, HexDirection.E);
ShowCost("道 畑3", c => c.Farm = 3);
ShowCost("道 下り坂", c => c.Elevation = 2);
ShowCost("道 壁の中へ", c => c.Walled = true);
ShowCost("道 水中", c => c.WaterLevel = 4);
ShowCost("道 上る崖", c => c.Elevation = 5);
ShowCost("道 下る崖", c => c.Elevation = 1);
int outside = costs.GetMoveCost(costs.GetCell(3, 1), null, HexDirection.E);
Print($"地図の外 {outside}");

// 0 から 1 へは直接渡れるが、4 を通る道のほうが安い
HexGrid small = new HexGrid(4, 2);
small.AddRoad(small.GetCell(0, 0), HexDirection.NE);
small.AddRoad(small.GetCell(0, 1), HexDirection.SE);
foreach (int i in new[] { 2, 3, 5, 6, 7 }) small.Cells[i].WaterLevel = 1;
small.ShowUpdates = true;
Console.WriteLine("[三つのセル]");
small.FindDistancesTo(small.Cells[0]);

HexGrid grid = new HexGrid(6, 4);
grid.GetCell(2, 1).WaterLevel = 1;
grid.GetCell(2, 2).Elevation = 2;
grid.GetCell(3, 0).Walled = true;
grid.GetCell(1, 1).Plant = 3;
grid.GetCell(4, 3).Elevation = 1;
grid.GetCell(5, 2).Farm = 2;
grid.GetCell(5, 3).WaterLevel = 2;
HexCell road = grid.GetCell(0, 2);
foreach (HexDirection d in new[]
    { HexDirection.NE, HexDirection.E, HexDirection.E, HexDirection.SE })
{
    grid.AddRoad(road, d);
    road = grid.GetNeighbor(road, d);
}
grid.FindDistancesTo(grid.GetCell(0, 1));
grid.Show("列0 行1 から");
grid.FindDistancesTo(grid.GetCell(3, 2));
grid.Show("列3 行2 から");

void ShowCost(string name, Action<HexCell> change)
{
    HexCell to = costs.GetCell(2, 1);
    (to.Elevation, to.WaterLevel, to.Walled) = (3, 0, false);
    (to.Urban, to.Farm, to.Plant) = (0, 0, 0);
    change(to);
    Print($"{name} {costs.GetMoveCost(from, to, HexDirection.E)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexDirection { NE, E, SE, SW, W, NW }

class HexCell
{
    public int Index, Column, Row, Elevation, WaterLevel;
    public int Urban, Farm, Plant;
    public bool Walled;
    public bool[] Roads = new bool[6];
    public int Distance = int.MaxValue;
    public bool IsUnderwater => WaterLevel > Elevation;
}

class HexGrid
{
    readonly int width, height;
    public readonly HexCell[] Cells;
    public bool ShowUpdates;

    public HexGrid(int width, int height)
    {
        this.width = width;
        this.height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
            Cells[i] = new HexCell
                { Index = i, Column = i % width, Row = i / width };
    }

    // 通れないときは -1 を返す。neighbor が null なら地図の外
    public int GetMoveCost(HexCell current, HexCell neighbor, HexDirection d)
    {
        if (neighbor == null || neighbor.IsUnderwater) return -1;
        int difference = Math.Abs(neighbor.Elevation - current.Elevation);
        if (difference > 1) return -1;
        if (current.Roads[(int)d]) return 1;
        if (current.Walled != neighbor.Walled) return -1;
        int cost = neighbor.Elevation == current.Elevation ? 5 : 10;
        return cost + neighbor.Urban + neighbor.Farm + neighbor.Plant;
    }

    public void FindDistancesTo(HexCell start)
    {
        foreach (HexCell cell in Cells) cell.Distance = int.MaxValue;
        List<HexCell> frontier = new List<HexCell>();
        SetDistance(start, 0);
        frontier.Add(start);
        while (frontier.Count > 0)
        {
            HexCell current = frontier[0];
            frontier.RemoveAt(0);
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                int moveCost = GetMoveCost(current, neighbor, d);
                if (moveCost < 0) continue;
                int distance = current.Distance + moveCost;
                if (distance >= neighbor.Distance) continue;
                if (neighbor.Distance == int.MaxValue) frontier.Add(neighbor);
                SetDistance(neighbor, distance);
                frontier.Sort((a, b) => a.Distance.CompareTo(b.Distance));
            }
        }
    }

    void SetDistance(HexCell cell, int distance)
    {
        cell.Distance = distance;
        if (ShowUpdates) Console.WriteLine($"セル{cell.Index} に {distance}");
    }

    public HexCell GetCell(int column, int row)
    {
        if (column < 0 || column >= width || row < 0 || row >= height)
            return null;
        return Cells[column + row * width];
    }

    // 隣のセルを返す。盤の外なら null
    public HexCell GetNeighbor(HexCell cell, HexDirection direction)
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

    public void AddRoad(HexCell cell, HexDirection d)
    {
        cell.Roads[(int)d] = true;
        GetNeighbor(cell, d).Roads[((int)d + 3) % 6] = true;
    }

    public void Show(string name)
    {
        Console.WriteLine($"[{name}]");
        for (int row = height - 1; row >= 0; row--)
        {
            // 奇数行は、右へずらして表示する
            string line = row % 2 == 0 ? "" : "  ";
            for (int column = 0; column < width; column++)
            {
                int distance = GetCell(column, row).Distance;
                string text = distance == int.MaxValue ? "-" : $"{distance}";
                line += text.PadLeft(3);
            }
            Console.WriteLine(line);
        }
    }
}
