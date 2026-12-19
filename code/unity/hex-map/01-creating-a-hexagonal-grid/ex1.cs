Show(0, 0);
Show(1, 1);
Show(2, 2);
Show(0, 3);
Show(5, 3);

static void Show(int column, int row)
{
    Vector3 center = HexMetrics.Position(column, row);
    HexCoordinates cell = HexCoordinates.FromOffsetCoordinates(column, row);
    Print($"[列 {column} 行 {row}]");
    Print($"中心 {center.x:F2} {center.y:F2} {center.z:F2}");
    Print($"番号 ({cell.X}, {cell.Y}, {cell.Z})");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class HexMetrics
{
    public const float OuterRadius = 10f;
    public const float InnerRadius = OuterRadius * 0.866025404f;

    public static Vector3 Position(int column, int row)
    {
        float x = (column + row * 0.5f - row / 2) * (InnerRadius * 2f);
        return new Vector3(x, 0f, row * (OuterRadius * 1.5f));
    }
}

readonly struct HexCoordinates
{
    readonly int x, z;

    public int X => x;
    public int Z => z;

    public int Y => -x - z;

    public HexCoordinates(int x, int z)
    {
        this.x = x;
        this.z = z;
    }

    public static HexCoordinates FromOffsetCoordinates(int column, int row)
    {
        return new HexCoordinates(column - row / 2, row);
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
