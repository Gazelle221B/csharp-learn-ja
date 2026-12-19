Vector3 center = new Vector3(2f, 0f, 3f);
ShowCorner(HexDirection.NE, center);
ShowCorner(HexDirection.E, center);

ShowCounts(3, 3, true);
ShowCounts(4, 2);
ShowCounts(1, 3);
ShowCounts(1, 1);

static void ShowCorner(HexDirection direction, Vector3 center)
{
    // a はこのセル、b は隣、c は次の方角の隣の頂点
    Vector3 a = center + HexMetrics.GetSecondSolidCorner(direction);
    Vector3 b = a, c = a;
    b = a + HexMetrics.GetBridge(direction);
    c = a + HexMetrics.GetBridge(direction.Next());
    Vector3 bridge = HexMetrics.GetBridge(direction);
    Console.WriteLine($"[{direction} の角]");
    Print($"橋 {bridge.x:F3} {bridge.z:F3}");
    Print($"自分 {a.x:F3} {a.z:F3}");
    Print($"隣 {b.x:F3} {b.z:F3}");
    Print($"次の隣 {c.x:F3} {c.z:F3}");
}

static void ShowCounts(int width, int height, bool showCells = false)
{
    HexGrid grid = new HexGrid { Width = width, Height = height };
    int center = 0, bridge = 0, corner = 0;
    Print($"[{width}列 {height}行]");
    for (int row = 0; row < height; row++)
    {
        for (int column = 0; column < width; column++)
        {
            center += 6;
            string names = "";
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                int before = bridge;
                bool neighbor = grid.HasNeighbor(column, row, d);
                bool next = grid.HasNeighbor(column, row, d.Next());
                if (d <= HexDirection.SE && neighbor) bridge += 2;
                if (d <= HexDirection.E && neighbor && next) corner++;
                if (bridge > before) names += " " + d;
            }
            if (names == "") names = " -";
            if (showCells) Print($"{column + row * width}: 橋{names}");
        }
    }
    Print($"中心 {center} 橋 {bridge} 角 {corner}");
    Print($"合計 {center + bridge + corner}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum HexDirection { NE, E, SE, SW, W, NW }

static class HexDirectionExtensions
{
    public static HexDirection Previous(this HexDirection direction) =>
        direction == HexDirection.NE ? HexDirection.NW : direction - 1;

    public static HexDirection Next(this HexDirection direction) =>
        direction == HexDirection.NW ? HexDirection.NE : direction + 1;
}

static class HexMetrics
{
    public const float OuterRadius = 10f;
    public const float InnerRadius = OuterRadius * 0.866025404f;
    public const float SolidFactor = 0.75f;
    public const float BlendFactor = 1f - SolidFactor;

    // 真上から時計回りに並べ、最後に最初の角をもう一度置く
    static readonly Vector3[] corners =
    {
        new Vector3(0f, 0f, OuterRadius),
        new Vector3(InnerRadius, 0f, 0.5f * OuterRadius),
        new Vector3(InnerRadius, 0f, -0.5f * OuterRadius),
        new Vector3(0f, 0f, -OuterRadius),
        new Vector3(-InnerRadius, 0f, -0.5f * OuterRadius),
        new Vector3(-InnerRadius, 0f, 0.5f * OuterRadius),
        new Vector3(0f, 0f, OuterRadius)
    };

    public static Vector3 GetSecondSolidCorner(HexDirection direction) =>
        corners[(int)direction + 1] * SolidFactor;

    public static Vector3 GetBridge(HexDirection direction) =>
        (corners[(int)direction] + corners[(int)direction + 1]) * BlendFactor;
}

class HexGrid
{
    public int Width, Height;

    // その方角へ一歩進んだ先が、盤の中なら true
    public bool HasNeighbor(int column, int row, HexDirection direction)
    {
        int shift = row % 2;
        switch (direction)
        {
            case HexDirection.NE: return Contains(column + shift, row + 1);
            case HexDirection.E: return Contains(column + 1, row);
            case HexDirection.SE: return Contains(column + shift, row - 1);
            case HexDirection.SW: return Contains(column + shift - 1, row - 1);
            case HexDirection.W: return Contains(column - 1, row);
            default: return Contains(column + shift - 1, row + 1);
        }
    }

    bool Contains(int column, int row) =>
        column >= 0 && column < Width && row >= 0 && row < Height;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.x * scale, a.y * scale, a.z * scale);
}
