Console.WriteLine("[2 つのセル 通常 つなぐ]");
ShowDistance(0, 6, 19, 6);
ShowDistance(19, 6, 0, 6);
ShowDistance(1, 6, 19, 6);
ShowDistance(0, 6, 10, 6);
ShowDistance(0, 5, 19, 4);
ShowDistance(19, 5, 0, 8);
ShowDistance(3, 2, 8, 5);
ShowDistance(7, 3, 7, 3);

ShowColumns(4, 0, 43, 44, 180, 303, 304, 350, -10, 730, -400);
ShowColumns(3, 0, 86, 87, 130, 250, -10);

WrapMap map = new WrapMap(20);
ShowTravel("右端から左端へ", map, 18, 19, 0, 1);
ShowTravel("左端から右端へ", map, 1, 0, 19);
ShowTravel("途中のセル", map, 9, 10);
ShowTravel("ちょうど半周", map, 0, 10, 0);
ShowExplorable("つなぐ盤", true);
ShowExplorable("つながない盤", false);

// 5 列 4 行の盤で、探索できるセルを o で表す
static void ShowExplorable(string name, bool wrapping)
{
    Console.WriteLine($"[{name}]");
    for (int row = 3; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < 5; column++)
            line += WrapMap.IsExplorable(column, row, 5, 4, wrapping)
                ? "o " : ". ";
        Console.WriteLine(line.TrimEnd());
    }
}

static void ShowDistance(int column, int row, int toColumn, int toRow)
{
    HexCoordinates from = new HexCoordinates(column - row / 2, row);
    HexCoordinates to = new HexCoordinates(toColumn - toRow / 2, toRow);
    int flat = from.DistanceTo(to, 0), wrapped = from.DistanceTo(to, 20);
    Print($"{column},{row} から {toColumn},{toRow} {flat} {wrapped}");
}

// 組の列ごとに、ずらした量を並べる
static void ShowColumns(int count, params float[] positions)
{
    WrapMap map = new WrapMap(count * 5);
    Print($"[組が{count}列 一周{map.WrapWidth:F2}]");
    foreach (float x in positions)
    {
        string offsets = "";
        foreach (float offset in map.CenterMap(x))
            offsets += FormattableString.Invariant($"{offset + 0:F2} ");
        Print($"カメラ{x}");
        Console.WriteLine(offsets.TrimEnd());
    }
}

// 通るセルごとに、曲線の入口、中心、出口の横位置を並べる
static void ShowTravel(string name, WrapMap map, params int[] columns)
{
    Console.WriteLine($"[{name}]");
    for (int i = 0; i < columns.Length; i++)
    {
        var (a, b, c) = map.GetTravelCurve(columns, i);
        Print($"{a:F4} {b:F4} {c:F4}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record struct HexCoordinates(int X, int Z)
{
    public int Y => -X - Z;

    // wrapSize は一周の列の数。0 なら、つながない盤として数える
    public int DistanceTo(HexCoordinates other, int wrapSize)
    {
        int xy = GetDistanceXY(other.X, other.Y);
        if (wrapSize > 0)
        {
            xy = Math.Min(xy,
                GetDistanceXY(other.X + wrapSize, other.Y - wrapSize));
            xy = Math.Min(xy,
                GetDistanceXY(other.X - wrapSize, other.Y + wrapSize));
        }
        return (xy + Math.Abs(Z - other.Z)) / 2;
    }

    int GetDistanceXY(int otherX, int otherY) =>
        Math.Abs(X - otherX) + Math.Abs(Y - otherY);
}

class WrapMap
{
    const float InnerDiameter = 17.320508f;
    const int ChunkSizeX = 5;
    readonly int chunkCountX;
    public readonly float WrapWidth;

    public WrapMap(int width)
    {
        chunkCountX = width / ChunkSizeX;
        WrapWidth = width * InnerDiameter;
    }

    public static bool IsExplorable(
        int column, int row, int width, int height, bool wrapping)
    {
        return row > 0 && row < height - 1 &&
            (wrapping || column > 0 && column < width - 1);
    }

    // カメラの横位置から、組の列ごとのずらす量を求める
    public float[] CenterMap(float x)
    {
        x -= MathF.Floor(x / WrapWidth) * WrapWidth;
        float columnX = x / (ChunkSizeX * InnerDiameter);
        // 組の列が偶数なら、二つの列の境目を中心に考える
        float half = chunkCountX % 2 == 0 ? 0.5f : 0;
        int center = (int)MathF.Floor(columnX + half);
        int first = center - chunkCountX / 2;
        int last = first + chunkCountX - 1;
        float[] offsets = new float[chunkCountX];
        for (int i = 0; i < chunkCountX; i++)
        {
            if (i < first) offsets[i] = WrapWidth;
            else if (i > last) offsets[i] = -WrapWidth;
        }
        return offsets;
    }

    // position を、reference から見て近い側の位置へ直す
    float GetNear(float position, float reference)
    {
        float delta = position - reference;
        if (delta > WrapWidth * 0.5f) return position - WrapWidth;
        if (delta < -WrapWidth * 0.5f) return position + WrapWidth;
        return position;
    }

    // どれも同じ偶数行にあるセルとして、横位置だけを求める
    public (float a, float b, float c) GetTravelCurve(int[] columns, int i)
    {
        float b = columns[i] * InnerDiameter, a = b, c = b;
        if (i > 0)
            a = (GetNear(columns[i - 1] * InnerDiameter, b) + b) * 0.5f;
        if (i < columns.Length - 1)
            c = (b + GetNear(columns[i + 1] * InnerDiameter, b)) * 0.5f;
        return (a, b, c);
    }
}
