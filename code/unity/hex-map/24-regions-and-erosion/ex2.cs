// 番号は左手前から右へ進む。6 列 5 行。上の行ほど奥にある
string[] map =
{
    "0 1 0 0 2 0",
    "0 0 5 4 0 0",
    "1 4 3 3 7 -1",
    "0 2 6 1 2 0",
    "-2 0 1 0 0 0"
};
Erode("侵食しない", map, 0);
Erode("半分にする", map, 50);
Erode("三割だけ", map, 30);
Erode("全部ならす", map, 100);
Erode("坂だけの土地", new[] { "1 2 3", "0 1 2" }, 100);
Erode("一段下がると止まる", new[] { "0 2 0" }, 50);
Erode("崖が続く", new[] { "6 3 0" }, 100);

static void Erode(string name, string[] map, int percentage)
{
    HexGrid grid = new HexGrid(map);
    Console.WriteLine($"[{name} {percentage}%]");
    int sum = grid.Cells.Sum(cell => cell.Elevation);
    grid.ErodeLand(percentage);
    Console.WriteLine("候補 " + string.Join(" ", grid.Counts.Take(8)));
    if (grid.Moves.Count > 0)
        Console.WriteLine("移動 " + string.Join(" ", grid.Moves.Take(4)));
    Console.WriteLine($"回数 {grid.Moves.Count}");
    int after = grid.Cells.Sum(cell => cell.Elevation);
    Console.WriteLine($"標高の合計 {sum} から {after}");
    if (grid.Moves.Count == 0) return;
    for (int row = grid.Height - 1; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < grid.Width; column++)
        {
            int elevation = grid.Cells[column + row * grid.Width].Elevation;
            line += FormattableString.Invariant($"{elevation,2} ");
        }
        Console.WriteLine(line.TrimEnd());
    }
}

class HexCell
{
    public int Index, Elevation;
    public readonly List<HexCell> Neighbors = new List<HexCell>();
}

class HexGrid
{
    public readonly int Width, Height;
    public readonly HexCell[] Cells;
    // 候補の数と、土が動いた番号の記録
    public readonly List<int> Counts = new List<int>();
    public readonly List<string> Moves = new List<string>();

    public HexGrid(string[] map)
    {
        Height = map.Length;
        Width = map[0].Split(' ').Length;
        Cells = new HexCell[Width * Height];
        for (int i = 0; i < Cells.Length; i++)
        {
            string text = map[Height - 1 - i / Width].Split(' ')[i % Width];
            int elevation = text[0] == '-' ? -(text[1] - '0') : text[0] - '0';
            Cells[i] = new HexCell { Index = i, Elevation = elevation };
        }
        foreach (HexCell cell in Cells) AddNeighbors(cell);
    }

    // 二段以上低い隣があれば、崖として削る
    static bool IsErodible(HexCell cell)
    {
        foreach (HexCell neighbor in cell.Neighbors)
            if (neighbor.Elevation <= cell.Elevation - 2) return true;
        return false;
    }

    // 土を受け取る隣。この演習では、番号が一番小さいものを選ぶ
    static HexCell GetErosionTarget(HexCell cell)
    {
        HexCell target = null;
        foreach (HexCell neighbor in cell.Neighbors)
        {
            if (neighbor.Elevation > cell.Elevation - 2) continue;
            if (target == null || neighbor.Index < target.Index)
                target = neighbor;
        }
        return target;
    }

    public void ErodeLand(int erosionPercentage)
    {
        List<HexCell> cells = new List<HexCell>();
        foreach (HexCell cell in Cells)
            if (IsErodible(cell)) cells.Add(cell);
        Counts.Add(cells.Count);
        int targetCount = cells.Count * (100 - erosionPercentage) / 100;
        // 間違えても終わるように、回数を 99 までにする
        while (cells.Count > targetCount && Moves.Count < 99)
        {
            // この演習では、番号が一番小さい候補を削る
            HexCell cell = cells.MinBy(candidate => candidate.Index);
            HexCell target = GetErosionTarget(cell);
            Moves.Add($"{cell.Index}>{target.Index}");
            cell.Elevation--;
            target.Elevation++;
            if (!IsErodible(cell)) cells.Remove(cell);
            foreach (HexCell neighbor in cell.Neighbors)
            {
                if (neighbor.Elevation == cell.Elevation + 2 &&
                    !cells.Contains(neighbor)) cells.Add(neighbor);
            }
            if (IsErodible(target) && !cells.Contains(target))
                cells.Add(target);
            foreach (HexCell neighbor in target.Neighbors)
            {
                if (neighbor != cell &&
                    neighbor.Elevation == target.Elevation + 1 &&
                    !IsErodible(neighbor)) cells.Remove(neighbor);
            }
            Counts.Add(cells.Count);
        }
    }

    void AddNeighbors(HexCell cell)
    {
        int column = cell.Index % Width, row = cell.Index / Width;
        int odd = row & 1;
        // NE、E、SE、SW、W、NW の順
        var offsets = new[] { (odd, 1), (1, 0), (odd, -1),
            (odd - 1, -1), (-1, 0), (odd - 1, 1) };
        foreach (var (x, z) in offsets)
        {
            int c = column + x, r = row + z;
            if (c < 0 || c >= Width || r < 0 || r >= Height) continue;
            cell.Neighbors.Add(Cells[c + r * Width]);
        }
    }
}
