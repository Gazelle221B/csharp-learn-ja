Show(1, 0, 0);
Show(3, 1, 1);

Console.WriteLine("[解像度 3 の中心]");
PointyHexagonGrid grid = new PointyHexagonGrid(3);
for (int z = 0; z < 3; z++)
    Console.WriteLine($"行 {z} の先頭 {Format(grid.GetCenter(0, z))}");
Console.WriteLine($"行 2 の最後 {Format(grid.GetCenter(2, 2))}");
Console.WriteLine($"角の場所 {grid.CountCorners()} か所");

static void Show(int resolution, int x, int z)
{
    PointyHexagonGrid grid = new PointyHexagonGrid(resolution);
    grid.Execute(z);
    int vi = 7 * (resolution * z + x), ti = 6 * (resolution * z + x);
    Console.WriteLine($"[解像度 {resolution} の ({x}, {z})]");
    for (int i = 1; i <= 6; i++)
        Console.WriteLine($"角 {i}: {Format(grid.vertices[vi + i])}");
    for (int i = 0; i < 6; i++)
        Console.WriteLine($"三角形: {grid.triangles[ti + i]}");
}

static string Format(float2 v) => $"{Round(v.x)} {Round(v.y)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F2}");

class PointyHexagonGrid
{
    readonly int resolution;
    // 正三角形の高さの半分。六角形の横幅は、この 2 倍になる
    readonly float h = MathF.Sqrt(3f) / 4f;
    public readonly float2[] vertices;
    public readonly int3[] triangles;

    public PointyHexagonGrid(int resolution)
    {
        this.resolution = resolution;
        vertices = new float2[7 * resolution * resolution];
        triangles = new int3[6 * resolution * resolution];
    }

    // x は横、y は奥行き(Unity の Z)
    public float2 GetCenter(int x, int z)
    {
        if (resolution == 1) return new float2(0f, 0f);
        // 行 0 の左端。全体の真ん中が原点になる所から始める
        float2 start = new float2(
            (0.5f - resolution) * h, -0.375f * (resolution - 1));
        // 奇数の行だけ、横幅の半分だけ右へずらす
        float shift = (z & 1) == 1 ? h : 0f;
        float2 step = new float2(2f * h * x + shift, 0.75f * z);
        return (start + step) / resolution;
    }

    public void Execute(int z)
    {
        int vi = 7 * resolution * z, ti = 6 * resolution * z;
        for (int x = 0; x < resolution; x++, vi += 7, ti += 6)
        {
            float2 center = GetCenter(x, z);
            vertices[vi] = center;
            // 中心から見た六つの角。下から時計回りに並べる
            float2[] corners =
            {
                new float2(0f, -0.5f), new float2(-h, -0.25f),
                new float2(-h, 0.25f), new float2(0f, 0.5f),
                new float2(h, 0.25f), new float2(h, -0.25f),
            };
            for (int i = 1; i <= 6; i++)
            {
                vertices[vi + i] = center + corners[i - 1] / resolution;
                int next = i < 6 ? i + 1 : 1;
                triangles[ti + i - 1] = new int3(vi, vi + i, vi + next);
            }
        }
    }

    // 隣の六角形と同じ位置にある角を、一か所として数える
    public int CountCorners()
    {
        for (int z = 0; z < resolution; z++) Execute(z);
        List<float2> places = new List<float2>();
        for (int i = 0; i < vertices.Length; i++)
            if (i % 7 != 0 && !places.Any(place => IsSame(place, vertices[i])))
                places.Add(vertices[i]);
        return places.Count;
    }

    static bool IsSame(float2 a, float2 b) =>
        MathF.Abs(a.x - b.x) + MathF.Abs(a.y - b.y) < 0.001f;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }

    public static float2 operator +(float2 a, float2 b) =>
        new float2(a.x + b.x, a.y + b.y);

    public static float2 operator /(float2 a, float s) =>
        new float2(a.x / s, a.y / s);
}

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
