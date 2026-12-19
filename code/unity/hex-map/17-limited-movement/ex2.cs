// 番号は左手前から右へ進む。8 列 3 行
HexGrid grid = new HexGrid(8, 3);
// 上の行の二つは飾りで費用 6、その先は道でつながる
grid.Cells[18].Plant = 1;
grid.Cells[19].Plant = 1;
grid.AddRoad(19, 20, 21, 13, 12);
grid.Cells[7].Elevation = 1;
foreach (int i in new[] { 14, 22 }) grid.Cells[i].IsUnderwater = true;

grid.Show("枠24", 9, 12, 24);
grid.Show("枠12", 9, 12, 12);
grid.Show("枠12 逆向き", 12, 9, 12);
grid.Show("枠5", 9, 12, 5);
grid.Show("枠8 高台へ", 4, 7, 8);
grid.Show("枠12 高台へ", 4, 7, 12);
grid.Show("枠12 同じセル", 9, 9, 12);

class HexCell
{
    public int Index, Column, Row, Elevation, Plant;
    public bool IsUnderwater;
    public bool[] Roads = new bool[6];
    public int Distance, SearchHeuristic, SearchPhase;
    public HexCell PathFrom, NextWithSamePriority;
    public int SearchPriority => Distance + SearchHeuristic;

    public int DistanceTo(HexCell other)
    {
        int x = Column - Row / 2 - (other.Column - other.Row / 2);
        int z = Row - other.Row;
        return (Math.Abs(x) + Math.Abs(x + z) + Math.Abs(z)) / 2;
    }
}

class HexGrid
{
    readonly int width, height;
    public readonly HexCell[] Cells;
    readonly HexCellPriorityQueue frontier = new HexCellPriorityQueue();
    int searchFrontierPhase;

    public HexGrid(int width, int height)
    {
        this.width = width;
        this.height = height;
        Cells = new HexCell[width * height];
        for (int i = 0; i < Cells.Length; i++)
            Cells[i] = new HexCell
                { Index = i, Column = i % width, Row = i / width };
    }

    // 前の探索の記録を消さずに始める
    bool Search(HexCell start, HexCell goal, int speed)
    {
        frontier.Clear();
        searchFrontierPhase += 2;
        start.SearchPhase = searchFrontierPhase;
        start.Distance = 0;
        start.PathFrom = null;
        start.SearchHeuristic = start.DistanceTo(goal);
        frontier.Enqueue(start);
        while (frontier.Count > 0)
        {
            HexCell current = frontier.Dequeue();
            current.SearchPhase += 1;
            if (current == goal) return true;
            int currentTurn = (current.Distance - 1) / speed;
            for (int d = 0; d < 6; d++)
            {
                HexCell neighbor = GetNeighbor(current, d);
                if (neighbor == null || neighbor.IsUnderwater) continue;
                // 今回すでに取り出したセルは、もう調べない
                if (neighbor.SearchPhase > searchFrontierPhase) continue;
                int moveCost = GetMoveCost(current, neighbor, d);
                int distance = current.Distance + moveCost;
                if (moveCost > speed) continue;
                int turn = (distance - 1) / speed;
                if (turn > currentTurn) distance = turn * speed + moveCost;
                if (neighbor.SearchPhase < searchFrontierPhase)
                {
                    neighbor.SearchPhase = searchFrontierPhase;
                    neighbor.Distance = distance;
                    neighbor.PathFrom = current;
                    neighbor.SearchHeuristic = neighbor.DistanceTo(goal);
                    frontier.Enqueue(neighbor);
                }
                else if (distance < neighbor.Distance)
                {
                    int oldPriority = neighbor.SearchPriority;
                    neighbor.Distance = distance;
                    neighbor.PathFrom = current;
                    frontier.Change(neighbor, oldPriority);
                }
            }
        }
        return false;
    }

    static int GetMoveCost(HexCell current, HexCell neighbor, int direction)
    {
        if (current.Roads[direction]) return 1;
        bool flat = neighbor.Elevation == current.Elevation;
        return (flat ? 5 : 10) + neighbor.Plant;
    }

    public void Show(string name, int start, int goal, int speed)
    {
        Console.WriteLine($"[{name} {start} から {goal}]");
        bool found = Search(Cells[start], Cells[goal], speed);
        List<HexCell> path = new List<HexCell>();
        HexCell cell = found ? Cells[goal] : null;
        for (; cell != null; cell = cell.PathFrom) path.Insert(0, cell);
        if (!found) Console.WriteLine("届かない");
        else
        {
            string indices = "道筋", distances = "累計", turns = "ターン";
            foreach (HexCell step in path)
            {
                indices += " " + step.Index;
                distances += " " + step.Distance;
                turns += " " + (step.Distance - 1) / speed;
            }
            Console.WriteLine(indices);
            Console.WriteLine(distances);
            Console.WriteLine(turns);
        }
        Console.WriteLine($"棚の番号 {searchFrontierPhase}");
        for (int row = height - 1; row >= 0; row--)
        {
            string line = row % 2 == 0 ? "" : " ";
            for (int column = 0; column < width; column++)
                line += $"{Cells[column + row * width].SearchPhase,2} ";
            Console.WriteLine(line.TrimEnd());
        }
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

// 前回作った、優先度ごとの棚
class HexCellPriorityQueue
{
    readonly List<HexCell> buckets = new List<HexCell>();
    int minimum = int.MaxValue;
    public int Count;

    public void Enqueue(HexCell cell)
    {
        int priority = cell.SearchPriority;
        while (buckets.Count <= priority) buckets.Add(null);
        cell.NextWithSamePriority = buckets[priority];
        buckets[priority] = cell;
        minimum = Math.Min(minimum, priority);
        Count++;
    }

    public HexCell Dequeue()
    {
        while (buckets[minimum] == null) minimum++;
        HexCell cell = buckets[minimum];
        buckets[minimum] = cell.NextWithSamePriority;
        cell.NextWithSamePriority = null;
        Count--;
        return cell;
    }

    public void Change(HexCell cell, int oldPriority)
    {
        HexCell current = buckets[oldPriority];
        if (current == cell)
        {
            buckets[oldPriority] = cell.NextWithSamePriority;
        }
        else
        {
            while (current.NextWithSamePriority != cell)
                current = current.NextWithSamePriority;
            current.NextWithSamePriority = cell.NextWithSamePriority;
        }
        Count--;
        Enqueue(cell);
    }

    public void Clear()
    {
        buckets.Clear();
        Count = 0;
        minimum = int.MaxValue;
    }
}
