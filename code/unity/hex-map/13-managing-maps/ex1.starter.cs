ShowSize(20, 15);
ShowSize(80, 60);
ShowSize(5, 5);
ShowSize(22, 15);
ShowSize(40, 31);
ShowSize(0, 15);
ShowSize(-5, 15);
ShowSize(20, 0);
ShowSize(20, -5);
ShowSize(100, 100);
ShowSize(105, 100);
ShowSize(65535, 65535);

ShowCamera(80, 60, 1200f, 800f);
ShowCamera(20, 15, 1200f, 800f);
ShowCamera(20, 15, 200f, 100f);
ShowCamera(20, 15, -5f, 215f);
ShowCamera(40, 30, 700f, -30f);

static void ShowSize(int width, int height)
{
    bool valid = HexGrid.IsValidMapSize(width, height);
    Print($"[{width}列 {height}行]");
    if (!valid)
    {
        Console.WriteLine("作れない");
        return;
    }
    HexGrid grid = new HexGrid(width, height);
    Print($"区画 {grid.ChunkCountX} {grid.ChunkCountZ}");
    Print($"全部で {grid.ChunkCount} 区画");
}

static void ShowCamera(int width, int height, float x, float z)
{
    Vector3 p = new HexGrid(width, height)
        .ClampPosition(new Vector3(x, 0f, z));
    Print($"[{width}列 {height}行]");
    Print($"{x:F0} {z:F0}");
    Print($" から {p.x:F2} {p.z:F2}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HexGrid
{
    const float OuterRadius = 10f;
    const float InnerRadius = OuterRadius * 0.866025404f;
    const int ChunkSizeX = 5, ChunkSizeZ = 5;
    const int MaxCells = 10000;

    public readonly int Width, Height, ChunkCountX, ChunkCountZ;
    public int ChunkCount => ChunkCountX * ChunkCountZ;

    public HexGrid(int width, int height)
    {
        Width = width;
        Height = height;
        // TODO: 列と行から、横と奥の区画の数を求める

    }

    public static bool IsValidMapSize(int width, int height)
    {
        // TODO: 列と行が正で、どちらも区画へ余りなく分かれるか調べる

        // TODO: 掛けた数が int からあふれないようにして、上限と比べる
        return true;
    }

    public Vector3 ClampPosition(Vector3 position)
    {
        // TODO: X を、0 から右端のセルまでの範囲へ収める

        // TODO: Z を、0 から一番奥の行までの範囲へ収める

        return position;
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
