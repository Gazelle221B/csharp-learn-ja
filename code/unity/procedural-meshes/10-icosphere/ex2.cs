Console.WriteLine("[帯の角]");
float longest = 0f;
for (int id = 0; id < 5; id++)
{
    Strip strip = CreateStrip(id);
    Console.WriteLine($"帯 {id}: 下 {strip.lowLeft} {strip.lowRight}"
        + $"・上 {strip.highLeft} {strip.highRight}");
    longest = MathF.Max(longest, strip.GetLongestEdge());
}
Console.WriteLine(FormattableString.Invariant($"最長の辺 {longest:F3}"));

foreach (int resolution in new[] { 1, 2, 4 })
{
    Icosphere sphere = new Icosphere(resolution);
    for (int i = 0; i < 5 * resolution; i++) sphere.Execute(i);

    Console.WriteLine($"[解像度 {resolution}]");
    if (resolution == 2) sphere.ShowColumn(1, 0);
    if (resolution == 2) sphere.ShowColumn(4, 1);
    Console.WriteLine($"三角形 {sphere.triangles.Length} 枚");
    Console.WriteLine($"閉じた辺 {sphere.CountClosedEdges()}"
        + $" / {sphere.triangles.Length * 3 / 2}");
}

// 下の輪は 0・2・4・6・8、上の輪は 1・3・5・7・9 の番号を使う
static Strip CreateStrip(int id) => new Strip
{
    lowLeft = 2 * id,
    lowRight = id == 4 ? 0 : 2 * id + 2,
    highLeft = id == 0 ? 9 : 2 * id - 1,
    highRight = 2 * id + 1,
};

class Icosphere
{
    readonly int resolution, resolutionV;
    public readonly int3[] triangles;

    public Icosphere(int resolution)
    {
        this.resolution = resolution;
        resolutionV = 2 * resolution;
        triangles = new int3[20 * resolution * resolution];
    }

    public void Execute(int i)
    {
        int u = i / 5, id = i - 5 * u;
        int column = resolution * id + u;
        int vi = resolutionV * column + 2, ti = 2 * resolutionV * column;
        bool firstColumn = u == 0;
        u++;

        // 左の下と、左の上の点。最初の列では隣の帯にある
        int left = firstColumn ? 0 : vi - resolutionV;
        int leftUp = !firstColumn ? vi - resolutionV + 1
            : (id == 0 ? 4 : id - 1) * resolutionV * resolution + 2;

        for (int v = 1; v < resolutionV; v++)
        {
            triangles[ti++] = new int3(vi, left, leftUp);
            triangles[ti++] = new int3(vi, leftUp, vi + 1);
            vi++;
            left = leftUp;
            // 下側の最初の辺だけは、隣の帯の列を一本ずつ横切る
            leftUp += firstColumn && v <= resolution - u ? resolutionV : 1;
        }

        // 最後の段では、次の帯へつながる上の辺の点を使う
        if (!firstColumn)
            leftUp = resolutionV * resolution * (id == 0 ? 5 : id)
                - resolution + u + 1;
        int up = u < resolution ? leftUp + 1 : 1;
        triangles[ti++] = new int3(vi, left, leftUp);
        triangles[ti] = new int3(vi, leftUp, up);
    }

    public void ShowColumn(int id, int u)
    {
        Console.WriteLine($"帯 {id} の列 {u}");
        int first = 2 * resolutionV * (resolution * id + u);
        for (int i = first; i < first + 2 * resolutionV; i++)
            Console.WriteLine(
                $"{triangles[i].x} {triangles[i].y} {triangles[i].z}");
    }

    // 隣の三角形が同じ辺を逆向きにたどっていれば、そこは閉じている
    public int CountClosedEdges()
    {
        HashSet<(int From, int To)> edges = new HashSet<(int From, int To)>();
        foreach (int3 t in triangles)
        {
            edges.Add((t.x, t.y));
            edges.Add((t.y, t.z));
            edges.Add((t.z, t.x));
        }
        return edges.Count(edge =>
            edge.From < edge.To && edges.Contains((edge.To, edge.From)));
    }
}

class Strip
{
    public int lowLeft, lowRight, highLeft, highRight;

    // 帯の四面が使う辺のうち、いちばん長いもの
    public float GetLongestEdge()
    {
        float3 a = GetCorner(lowLeft, -1), b = GetCorner(lowRight, -1);
        float3 c = GetCorner(highLeft, 1), d = GetCorner(highRight, 1);
        return new[]
        {
            GetDistance(a, b), GetDistance(c, d), GetDistance(a, c),
            GetDistance(a, d), GetDistance(b, d),
        }.Max();
    }

    static float3 GetCorner(int id, int ySign)
    {
        float angle = 0.2f * MathF.PI * id, radius = 0.4f * MathF.Sqrt(5f);
        return new float3(radius * MathF.Sin(angle),
            ySign * 0.2f * MathF.Sqrt(5f), -radius * MathF.Cos(angle));
    }

    static float GetDistance(float3 a, float3 b)
    {
        float x = a.x - b.x, y = a.y - b.y, z = a.z - b.z;
        return MathF.Sqrt(x * x + y * y + z * z);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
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
}
