const int Width = 6, Height = 4;

Show(9f, 6f);
Show(24f, 8f);
Show(-1f, 9.5f);
Show(47f, 22f);
Show(95f, 45f);
// 奥の行の左端と、右端の外。X と列の番号が違うところ
Show(1f, 29f);
Show(104f, 31f);
Show(103f, 1f);
Show(-16f, 2f);
Show(26f, -15f);
Show(2f, 60f);

// 二つの数が、丸めで同じだけ変わるところ
ShowRounded(0.375f, 0.25f);
ShowRounded(0.375f, 0.375f);
ShowRounded(-0.75f, 0.375f);

static void Show(float x, float z)
{
    HexCoordinates cell = HexCoordinates.FromPosition(new Vector3(x, 0f, z));
    int index = GetCellIndex(cell);
    Print($"[({x:F1}, {z:F1}) を押す]");
    Print($"番号 ({cell.X}, {cell.Y}, {cell.Z})");
    Print($"配列 {index}");
}

static void ShowRounded(float x, float y)
{
    HexCoordinates cell = HexCoordinates.Round(x, y);
    Print($"[{x:F3} {y:F3}]");
    Print($"番号 ({cell.X}, {cell.Y}, {cell.Z})");
}

// 盤の外なら -1 を返す
static int GetCellIndex(HexCoordinates cell)
{
    int row = cell.Z;
    int column = cell.X + row / 2;
    if (row < 0 || row >= Height || column < 0 || column >= Width)
        return -1;
    return column + row * Width;
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class HexMetrics
{
    public const float OuterRadius = 10f;
    public const float InnerRadius = OuterRadius * 0.866025404f;
}

readonly struct HexCoordinates
{
    public readonly int X, Z;
    public int Y => -X - Z;

    public HexCoordinates(int x, int z)
    {
        X = x;
        Z = z;
    }

    public static HexCoordinates FromPosition(Vector3 position)
    {
        float x = position.x / (HexMetrics.InnerRadius * 2f);
        float y = -x;
        float offset = position.z / (HexMetrics.OuterRadius * 3f);
        x -= offset;
        y -= offset;
        return Round(x, y);
    }

    public static HexCoordinates Round(float x, float y)
    {
        float z = -x - y;
        int ix = (int)MathF.Round(x);
        int iy = (int)MathF.Round(y);
        int iz = (int)MathF.Round(z);
        if (ix + iy + iz != 0)
        {
            float dx = MathF.Abs(x - ix);
            float dy = MathF.Abs(y - iy);
            float dz = MathF.Abs(z - iz);
            if (dx > dy && dx > dz) ix = -iy - iz;
            else if (dz > dy) iz = -ix - iy;
        }
        return new HexCoordinates(ix, iz);
    }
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
}
