for (int z = 1; z <= 4; z++) Show(2, z);

// 行 z と、その一つ手前の行をつなぐ最初の四角
static void Show(int resolution, int z)
{
    int d = (resolution + 1) * z + 1;
    int a = d - resolution - 2, b = d - resolution - 1, c = d - 1;

    // 上の行が左に寄るとき。内側の辺は A と D
    int3 triangleA = new int3(a, c, d);
    int3 triangleB = new int3(a, d, b);
    // 奇数の行は右に寄るので、B と C の方が近い
    if ((z & 1) == 1)
    {
        triangleA = new int3(a, c, b);
        triangleB = new int3(b, c, d);
    }

    float longest = MathF.Max(
        GetLongest(resolution, triangleA), GetLongest(resolution, triangleB));
    Console.WriteLine($"[行 {z}]");
    Console.WriteLine($"{triangleA} / {triangleB}");
    Console.WriteLine(FormattableString.Invariant(
        $"いちばん長い辺 {longest:F2}"));
}

static float GetLongest(int resolution, int3 t) => MathF.Max(
    GetDistance(resolution, t.x, t.y), MathF.Max(
        GetDistance(resolution, t.y, t.z), GetDistance(resolution, t.z, t.x)));

// 横に並ぶ二点の間を 1 としたときの、二つの頂点の距離
static float GetDistance(int resolution, int from, int to)
{
    int rowFrom = from / (resolution + 1), rowTo = to / (resolution + 1);
    float x = to % (resolution + 1) - from % (resolution + 1)
        + GetShift(rowTo) - GetShift(rowFrom);
    float z = (rowTo - rowFrom) * MathF.Sqrt(3f) / 2f;
    return MathF.Sqrt(x * x + z * z);
}

static float GetShift(int row) => row % 2 == 0 ? -0.25f : 0.25f;

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct int3
{
    public int x, y, z;

    public int3(int x, int y, int z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public override string ToString() => $"{x} {y} {z}";
}
