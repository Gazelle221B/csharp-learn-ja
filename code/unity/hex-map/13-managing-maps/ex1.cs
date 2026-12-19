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
        ChunkCountX = width / ChunkSizeX;
        ChunkCountZ = height / ChunkSizeZ;
    }

    public static bool IsValidMapSize(int width, int height)
    {
        if (width <= 0 || height <= 0) return false;
        if (width % ChunkSizeX != 0 || height % ChunkSizeZ != 0) return false;
        return (long)width * height <= MaxCells;
    }

    public Vector3 ClampPosition(Vector3 position)
    {
        float maxX = (Width - 0.5f) * (InnerRadius * 2f);
        position.x = Math.Clamp(position.x, 0f, maxX);
        float maxZ = (Height - 1) * (OuterRadius * 1.5f);
        position.z = Math.Clamp(position.z, 0f, maxZ);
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
