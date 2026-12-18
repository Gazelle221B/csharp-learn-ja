Show(2, 1, 0);
Show(3, 1, 2);

// 行 z の、左から x 枚目の四角を見る
static void Show(int resolution, int z, int x)
{
    SquareGrid grid = new SquareGrid(resolution);
    // どの行から始めても同じになるかを見るため、後ろの行から作る
    for (int row = resolution - 1; row >= 0; row--) grid.Execute(row);

    Console.WriteLine($"[解像度 {resolution}]");
    Console.WriteLine($"頂点 {grid.vertices.Length}"
        + $"・三角形 {grid.triangles.Length}");
    Console.WriteLine($"空き {grid.CountEmpty()}・二度書き {grid.overwritten}");
    Console.WriteLine($"行 {z} の {x} 枚目");
    int vi = 4 * (resolution * z + x);
    for (int i = vi; i < vi + 4; i++)
        Console.WriteLine($"{i}: {grid.Describe(i)}");
    int ti = 2 * (resolution * z + x);
    for (int i = ti; i < ti + 2; i++)
        Console.WriteLine($"三角形 {i}: {grid.triangles[i]}");
    Console.WriteLine($"上を向く {grid.CountUp()} 枚");
}

class SquareGrid
{
    readonly int resolution;
    public readonly Vertex[] vertices;
    public readonly int3[] triangles;
    public int overwritten;

    public SquareGrid(int resolution)
    {
        this.resolution = resolution;
        vertices = new Vertex[4 * resolution * resolution];
        triangles = new int3[2 * resolution * resolution];
    }

    // 行 z の四角をすべて作る
    public void Execute(int z)
    {
        // 前の行までが使う数を飛ばすと、行どうしが重ならない
        int vi = 4 * resolution * z;
        int ti = 2 * resolution * z;
        float front = (float)z / resolution - 0.5f;
        float back = (z + 1f) / resolution - 0.5f;

        for (int x = 0; x < resolution; x++, vi += 4, ti += 2)
        {
            float left = (float)x / resolution - 0.5f;
            float right = (x + 1f) / resolution - 0.5f;
            SetVertex(vi, left, front, 0f, 0f);
            SetVertex(vi + 1, right, front, 1f, 0f);
            SetVertex(vi + 2, left, back, 0f, 1f);
            SetVertex(vi + 3, right, back, 1f, 1f);
            SetTriangle(ti, new int3(vi, vi + 2, vi + 1));
            SetTriangle(ti + 1, new int3(vi + 1, vi + 2, vi + 3));
        }
    }

    // 位置の X と Z、画像の U と V の順に渡す
    void SetVertex(int index, float x, float z, float u, float v)
    {
        if (vertices[index].written) overwritten++;
        vertices[index] = new Vertex
        {
            written = true, x = x, z = z, u = u, v = v,
        };
    }

    void SetTriangle(int index, int3 triangle)
    {
        if (triangles[index].x != triangles[index].y) overwritten++;
        triangles[index] = triangle;
    }

    public int CountEmpty() => vertices.Count(vertex => !vertex.written)
        + triangles.Count(triangle => triangle.x == triangle.y);

    // 上から見て、時計回りに並ぶ三角形を数える
    public int CountUp() => triangles.Count(triangle =>
    {
        Vertex a = vertices[triangle.x];
        Vertex b = vertices[triangle.y];
        Vertex c = vertices[triangle.z];
        return (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 0f;
    });

    public string Describe(int index)
    {
        Vertex vertex = vertices[index];
        return $"{Format(vertex.x)} {Format(vertex.z)}"
            + $"\nUV {Format(vertex.u)} {Format(vertex.v)}";
    }

    // 0 に負の符号が付いても、同じ 0 として表示する
    static string Format(float value) => FormattableString.Invariant(
        $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F2}");
}

struct Vertex
{
    public bool written;
    public float x, z, u, v;
}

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
