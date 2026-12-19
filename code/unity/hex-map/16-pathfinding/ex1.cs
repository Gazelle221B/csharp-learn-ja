// . は平地、~ は水中。上の行ほど奥にある。番号は左手前から右へ進む
string[] map =
{
    ". . . . . . . .",
    ". . . . . . . .",
    ". . . . . ~ ~ .",
    ". . . . ~ . ~ .",
    ". . . . . ~ ~ ."
};
HexGrid grid = new HexGrid(map);
Find("道なし", 17, 20);
Find("水を回る", 11, 15);
Find("水に囲まれた先", 8, 13);
Find("同じセル", 17, 17);

// 一行奥を回る道と、隣へ二歩で着く道
grid.AddRoad(17, 25, 26, 27, 28, 20);
grid.AddRoad(0, 8, 1);
Find("道を回る", 17, 20);
Find("逆向き", 20, 17);
Find("隣のセルへ二歩", 0, 1);

void Find(string name, int start, int goal)
{
    Console.WriteLine($"[{name} {start} から {goal}]");
    HexCell from = grid.Cells[start], to = grid.Cells[goal];
    bool found = grid.FindPath(from, to);
    string path = "道筋", distances = "費用", heuristics = "見積";
    if (found)
    {
        foreach (HexCell cell in grid.GetPath(from, to))
        {
            path += " " + cell.Index;
            distances += " " + cell.Distance;
            heuristics += " " + cell.SearchHeuristic;
        }
        Console.WriteLine(path);
        Console.WriteLine(distances);
        Console.WriteLine(heuristics);
    }
    else Console.WriteLine("届かない");
    Console.WriteLine($"取り出した数 {grid.TakenCount}");
}

class HexCell
{
    public int Index, Column, Row;
    public bool IsUnderwater;
    public bool[] Roads = new bool[6];
    public int Distance, SearchHeuristic;
    // 来たセル。出発地と、まだ届いていないセルでは null
    public HexCell PathFrom;

    public int SearchPriority => Distance + SearchHeuristic;

    // 地形を無視した、座標だけの歩数
    public int DistanceTo(HexCell other)
    {
        int x = Column - Row / 2 - (other.Column - other.Row / 2);
        int z = Row - other.Row;
        return (Math.Abs(x) + Math.Abs(x + z) + Math.Abs(z)) / 2;
    }
}

// 優先度の小さい候補から取り出す。同じなら、後から入れたほうを先にする
class Frontier
{
    readonly List<HexCell> cells = new List<HexCell>();
    public int Count => cells.Count;

    // すでに入っているセルは、今の優先度で入れ直す
    public void Put(HexCell cell)
    {
        cells.Remove(cell);
        cells.Add(cell);
    }

    public HexCell Take()
    {
        HexCell best = cells[0];
        foreach (HexCell cell in cells)
            if (cell.SearchPriority <= best.SearchPriority) best = cell;
        cells.Remove(best);
        return best;
    }
}

class HexGrid
{
    readonly int width, height;
    public readonly HexCell[] Cells;
    public int TakenCount;

    public HexGrid(string[] map)
    {
        height = map.Length;
        width = map[0].Split(' ').Length;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
        {
            int column = i % width, row = i / width;
            string mark = map[height - 1 - row].Split(' ')[column];
            Cells[i] = new HexCell
            {
                Index = i, Column = column, Row = row,
                IsUnderwater = mark == "~"
            };
        }
    }

    public bool FindPath(HexCell start, HexCell goal)
    {
        foreach (HexCell cell in Cells)
        {
            cell.Distance = int.MaxValue;
            cell.SearchHeuristic = 0;
            cell.PathFrom = null;
        }
        TakenCount = 0;
        Frontier frontier = new Frontier();
        start.Distance = 0;
        start.SearchHeuristic = start.DistanceTo(goal);
        frontier.Put(start);
        while (frontier.Count > 0)
        {
            HexCell current = frontier.Take();
            TakenCount++;
            if (current == goal) return true;
            for (int d = 0; d < 6; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || neighbor.IsUnderwater) continue;
                int distance = current.Distance + (current.Roads[d] ? 1 : 5);
                if (distance >= neighbor.Distance) continue;
                neighbor.Distance = distance;
                neighbor.PathFrom = current;
                neighbor.SearchHeuristic = neighbor.DistanceTo(goal);
                frontier.Put(neighbor);
            }
        }
        return false;
    }

    // 出発地から目的地までのセルを、進む順に並べて返す
    public List<HexCell> GetPath(HexCell start, HexCell goal)
    {
        List<HexCell> path = new List<HexCell>();
        for (HexCell cell = goal; cell != start; cell = cell.PathFrom)
            path.Add(cell);
        path.Add(start);
        path.Reverse();
        return path;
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

    // 並べた番号のセルを、順に道でつなぐ
    public void AddRoad(params int[] indices)
    {
        for (int i = 1; i < indices.Length; i++)
        {
            HexCell from = Cells[indices[i - 1]], to = Cells[indices[i]];
            for (int d = 0; d < 6; d++)
            {
                if (GetNeighbor(from, d) != to) continue;
                from.Roads[d] = true;
                to.Roads[(d + 3) % 6] = true;
            }
        }
    }
}
