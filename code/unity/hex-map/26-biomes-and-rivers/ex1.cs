foreach (var (elevation, moisture) in new[]
    { (8, 1), (7, 1), (8, 0.75f), (8, 0.5f), (6, 0.8f), (8, 0.25f), (3, 1) })
{
    int entries = RiverMap.GetOriginEntries(elevation, moisture);
    Console.WriteLine(FormattableString.Invariant(
        $"標高{elevation} 水分{moisture} {entries}口"));
}

// 標高の地図。水位は 3 なので、2 以下は海。番号は左手前から右へ進む
RiverMap map = new RiverMap(
    "7 7 7 8 8 1",
    "8 7 6 6 5 8",
    "8 8 5 8 4 7",
    "1 4 5 7 7 7");
Start(22, false);
Start(14, false);
Start(21, false);
Start(8, false);
Start(20, false);

map = new RiverMap(
    "7 7 7 7 7 7",
    "7 5 5 5 5 7",
    "7 7 7 7 5 7",
    "7 7 7 7 7 7");
Start(13, true);
map = new RiverMap("6 6 6", "6 3 6", "6 6 6");
Start(4, true);
// 平らな土地では、急に曲がる向きの口だけが減る
map = new RiverMap("5 5 5 1", "5 5 5 5", "5 5 5 5");
Start(1, false);
// 前の方角より番号が小さい向きへ、急に曲がる
map = new RiverMap("8 5", "5 5", "8 5");
Start(1, false);
map = new RiverMap("5 8", "5 5");
Start(1, false);
// 先の川が通った低いセルへは、二本目の川を入れない
map = new RiverMap("8 6 4 5 6");
Start(4, false);
Start(0, false);

// 始点にできれば、川を延ばす。lakes は、途中の湖の抽選に当たるか
void Start(int index, bool lakes)
{
    Console.WriteLine($"[{index} から]");
    if (!map.IsValidOrigin(index))
    {
        Console.WriteLine("始点にできない");
        return;
    }
    int length = map.CreateRiver(index, lakes);
    foreach (string line in map.Log) Console.WriteLine(line);
    Console.WriteLine($"長さ {length}");
}

class HexCell
{
    public int Elevation, WaterLevel = 3;
    public bool HasIncomingRiver, HasOutgoingRiver;
    public bool HasRiver => HasIncomingRiver || HasOutgoingRiver;
    public bool IsUnderwater => WaterLevel > Elevation;
}

class RiverMap
{
    const int SeaLevel = 3, ElevationMaximum = 8;
    static readonly string[] directionNames =
        { "NE", "E", "SE", "SW", "W", "NW" };
    readonly int width, height;
    readonly HexCell[] cells;
    public readonly List<string> Log = new List<string>();

    public RiverMap(params string[] map)
    {
        height = map.Length;
        width = map[0].Split(' ').Length;
        cells = new HexCell[width * height];
        for (int i = 0; i < cells.Length; i++)
        {
            string text = map[height - 1 - i / width].Split(' ')[i % width];
            cells[i] = new HexCell { Elevation = text[0] - '0' };
        }
    }

    // 始点の候補へ入れる回数
    public static int GetOriginEntries(int elevation, float moisture)
    {
        float weight = moisture * (elevation - SeaLevel) /
            (ElevationMaximum - SeaLevel);
        if (weight > 0.75f) return 4;
        if (weight > 0.5f) return 2;
        return weight > 0.25f ? 1 : 0;
    }

    public bool IsValidOrigin(int index)
    {
        if (cells[index].HasRiver || cells[index].IsUnderwater) return false;
        for (int d = 0; d < 6; d++)
        {
            int neighbor = GetNeighbor(index, d);
            if (neighbor < 0) continue;
            if (cells[neighbor].HasRiver) return false;
            if (cells[neighbor].IsUnderwater) return false;
        }
        return true;
    }

    public int CreateRiver(int origin, bool lakes)
    {
        Log.Clear();
        int length = 1, index = origin, direction = 0;
        while (!cells[index].IsUnderwater)
        {
            HexCell cell = cells[index];
            int minimum = int.MaxValue;
            int[] entries = new int[6];
            for (int d = 0; d < 6; d++)
            {
                int next = GetNeighbor(index, d);
                if (next < 0) continue;
                HexCell neighbor = cells[next];
                minimum = Math.Min(minimum, neighbor.Elevation);
                if (next == origin || neighbor.HasIncomingRiver) continue;
                if (neighbor.Elevation > cell.Elevation) continue;
                if (neighbor.HasOutgoingRiver)
                {
                    // ほかの川の始点へつなげて、長い一本の川にする
                    Connect(index, next);
                    Log.Add($"{index} から {next} の川へ");
                    return length;
                }
                int turn = (d - direction + 6) % 6;
                if (neighbor.Elevation < cell.Elevation) entries[d] += 3;
                if (length == 1 || turn != 2 && turn != 4) entries[d]++;
                entries[d]++;
            }
            if (entries.Sum() == 0)
            {
                if (length == 1) return 0;
                if (minimum >= cell.Elevation)
                {
                    cell.WaterLevel = minimum;
                    if (minimum == cell.Elevation) cell.Elevation--;
                }
                Log.Add($"{index} 標高{cell.Elevation} 水位{cell.WaterLevel}");
                break;
            }
            direction = Choose(entries);
            int to = GetNeighbor(index, direction);
            Connect(index, to);
            length++;
            if (minimum >= cell.Elevation && lakes)
            {
                cell.WaterLevel = cell.Elevation;
                cell.Elevation--;
            }
            string line = "";
            for (int d = 0; d < 6; d++)
                if (entries[d] > 0) line += $" {directionNames[d]}{entries[d]}";
            Log.Add($"{index} 標高{cell.Elevation} 水位{cell.WaterLevel}");
            Log.Add($" {line}");
            index = to;
        }
        return length;
    }

    // 抽選の代わりに、口数が一番多く、同じなら番号が小さい方角を選ぶ
    static int Choose(int[] entries) => Array.IndexOf(entries, entries.Max());

    void Connect(int from, int to)
    {
        cells[from].HasOutgoingRiver = true;
        cells[to].HasIncomingRiver = true;
    }

    // 方角は 0 から NE、E、SE、SW、W、NW の順。盤の外なら -1
    int GetNeighbor(int cell, int direction)
    {
        int odd = cell / width & 1;
        var (column, row) = direction switch
        {
            0 => (odd, 1),
            1 => (1, 0),
            2 => (odd, -1),
            3 => (odd - 1, -1),
            4 => (-1, 0),
            _ => (odd - 1, 1)
        };
        column += cell % width;
        row += cell / width;
        if (column < 0 || column >= width || row < 0 || row >= height)
            return -1;
        return column + row * width;
    }
}
