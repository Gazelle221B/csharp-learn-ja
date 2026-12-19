// 番号は左手前から右へ進む。8 列 5 行
LandGenerator land = new LandGenerator(8, 5);
int moved = land.Grow(19, 7, 1, 0);
Show($"19 から 7個 動いた数{moved}");
// 高い壁と、最も低い壁
foreach (int i in new[] { 4, 12, 20, 28, 36 }) land.Elevations[i] = 8;
moved = land.Grow(17, 40, 2, 0);
Show($"壁の左を2上げる {moved}");
foreach (int i in new[] { 4, 12, 20, 28, 36 }) land.Elevations[i] = -2;
moved = land.Grow(22, 40, -1, 0);
Show($"壁の右を1下げる {moved}");
moved = land.Grow(12, 5, -1, 0);
Show($"動けない中心 {moved}");
// 範囲の端と同じ標高には、なれる
moved = land.Grow(22, 40, -1, 0);
Show($"壁の右を-2まで下げる {moved}");
moved = land.Grow(17, 40, 5, 0);
Show($"全体を5上げる {moved}");

// 別の仕掛けが、乱数を二つ使った後
MapRandom.InitState(7);
MapRandom.Range(0, 10);
MapRandom.Range(0, 10);
uint state = MapRandom.State;
string first = Generate(12345, 12);
Show("シード 12345");
Console.WriteLine($"もう一度 {Generate(12345, 12) == first}");
Console.WriteLine($"シード 1 {Generate(1, 12) == first}");
Console.WriteLine($"大きさ 0 {Generate(12345, 0)}");

byte[] saved = LandFile.Save(new[] { -2, -1, 0, 3, 8 });
Console.WriteLine("保存 " + string.Join(" ", saved));
Load(4, saved);
Load(3, saved);
Load(3, new byte[] { 0, 1, 6 });
Load(4, new byte[] { 0, 127, 255 });

string Generate(int seed, int chunkSize)
{
    string result;
    try
    {
        land.Generate(seed, chunkSize);
        result = string.Join(" ", land.Elevations);
    }
    catch (ArgumentException)
    {
        result = "作れない";
    }
    string next = MapRandom.State == state ? "同じ" : "変わった";
    Console.WriteLine($"乱数の続き {next}");
    return result;
}

void Load(int version, byte[] data)
{
    string line = $"形式{version}";
    foreach (int elevation in LandFile.Load(version, data))
        line += FormattableString.Invariant($" {elevation}");
    Console.WriteLine(line);
}

void Show(string name)
{
    Console.WriteLine($"[{name}]");
    for (int row = 4; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < 8; column++)
            line += FormattableString.Invariant(
                $"{land.Elevations[column + row * 8],2} ");
        Console.WriteLine(line.TrimEnd());
    }
}

class LandGenerator
{
    const int ElevationMinimum = -2, ElevationMaximum = 8;
    readonly int width, height;
    public readonly int[] Elevations;

    public LandGenerator(int width, int height)
    {
        this.width = width;
        this.height = height;
        Elevations = new int[width * height];
    }

    public void Generate(int seed, int chunkSize)
    {
        uint original = 0;
        original = MapRandom.State;
        MapRandom.InitState(seed);
        try
        {
            if (chunkSize <= 0)
                throw new ArgumentException("塊の大きさが小さすぎます");
            Array.Clear(Elevations);
            for (int i = 0; i < 4; i++)
            {
                int center = MapRandom.Range(0, Elevations.Length);
                Grow(center, chunkSize, 1, 0.25f);
            }
        }
        finally
        {
            MapRandom.State = original;
        }
    }

    // 中心に近い候補から change だけ動かし、動いた数を返す
    public int Grow(int center, int size, int change, float jitterProbability)
    {
        // 候補のセルと優先度。同じ優先度なら、後から入れたほうを先にする
        List<(int cell, int priority)> frontier = new List<(int, int)>();
        bool[] found = new bool[Elevations.Length];
        frontier.Add((center, 0));
        found[center] = true;
        int moved = 0;
        while (moved < size && frontier.Count > 0)
        {
            int best = 0;
            for (int i = 1; i < frontier.Count; i++)
                if (frontier[i].priority <= frontier[best].priority) best = i;
            int current = frontier[best].cell;
            frontier.RemoveAt(best);
            int elevation = Elevations[current] + change;
            if (elevation < ElevationMinimum) continue;
            if (elevation > ElevationMaximum) continue;
            Elevations[current] = elevation;
            moved++;
            for (int d = 0; d < 6; d++)
            {
                int neighbor = GetNeighbor(current, d);
                if (neighbor < 0 || found[neighbor]) continue;
                found[neighbor] = true;
                int distance = GetDistance(neighbor, center);
                float value = MapRandom.Value;
                int jitter = value < jitterProbability ? 1 : 0;
                int priority = distance + jitter;
                frontier.Add((neighbor, priority));
            }
        }
        return moved;
    }

    int GetDistance(int a, int b)
    {
        int rowA = a / width, rowB = b / width;
        int x = a % width - rowA / 2 - (b % width - rowB / 2);
        int z = rowA - rowB;
        return (Math.Abs(x) + Math.Abs(x + z) + Math.Abs(z)) / 2;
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

static class LandFile
{
    public static byte[] Save(int[] elevations)
    {
        byte[] data = new byte[elevations.Length];
        for (int i = 0; i < data.Length; i++)
        {
            data[i] = (byte)(elevations[i] + 127);
        }
        return data;
    }

    public static int[] Load(int version, byte[] data)
    {
        int[] elevations = new int[data.Length];
        for (int i = 0; i < data.Length; i++)
        {
            elevations[i] = data[i];
            if (version >= 4) elevations[i] -= 127;
        }
        return elevations;
    }
}

// UnityEngine.Random の代わり。同じ状態からは、いつも同じ並びになる
static class MapRandom
{
    public static uint State;

    public static void InitState(int seed) => State = (uint)seed;

    static uint Next()
    {
        State = State * 1103515245 + 12345;
        return State / 65536 % 32768;
    }

    // 0 以上、1 未満の数
    public static float Value => Next() / 32768f;

    // min 以上、max 未満の整数
    public static int Range(int min, int max) =>
        min + (int)(Next() % (uint)(max - min));
}
