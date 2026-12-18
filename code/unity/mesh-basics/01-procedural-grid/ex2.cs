Show(4, 3);
Show(2, 5);

static void Show(int xSize, int ySize)
{
    ProceduralGrid grid = new ProceduralGrid(xSize, ySize);
    grid.Generate();
    Console.WriteLine($"[横{xSize}・縦{ySize}]");
    Console.WriteLine($"番号 {grid.triangles.Length} 個");
    ShowCell("左下のマス", grid, 0);
    ShowCell("二段目の左のマス", grid, xSize);
    ShowCell("右上のマス", grid, xSize * ySize - 1);
    Console.WriteLine($"表が手前の面 {CountFront(grid)} 枚");
    ShowUV(grid, 1, 1);
    ShowUV(grid, xSize, ySize - 1);
}

static void ShowCell(string name, ProceduralGrid grid, int cell)
{
    Console.WriteLine(name);
    Console.WriteLine(string.Join(" ", grid.triangles.Skip(cell * 6).Take(6)));
}

static void ShowUV(ProceduralGrid grid, int x, int y)
{
    Vector2 uv = grid.uv[y * (grid.xSize + 1) + x];
    Console.WriteLine(FormattableString.Invariant(
        $"({x}, {y}) の UV {uv.x:F2} {uv.y:F2}"));
}

// −Z 側から見て、時計回りに並ぶ三角形を数える
static int CountFront(ProceduralGrid grid)
{
    int count = 0;
    for (int t = 0; t < grid.triangles.Length; t += 3)
    {
        Vector3 a = grid.vertices[grid.triangles[t]];
        Vector3 b = grid.vertices[grid.triangles[t + 1]];
        Vector3 c = grid.vertices[grid.triangles[t + 2]];
        float turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        if (turn < 0f) count++;
    }
    return count;
}

class ProceduralGrid
{
    public readonly int xSize, ySize;
    public readonly Vector3[] vertices;
    public readonly Vector2[] uv;
    public readonly int[] triangles;

    public ProceduralGrid(int xSize, int ySize)
    {
        this.xSize = xSize;
        this.ySize = ySize;
        vertices = new Vector3[(xSize + 1) * (ySize + 1)];
        uv = new Vector2[vertices.Length];
        triangles = new int[xSize * ySize * 6];
    }

    public void Generate()
    {
        for (int y = 0, i = 0; y <= ySize; y++)
            for (int x = 0; x <= xSize; x++, i++)
            {
                vertices[i] = new Vector3(x, y, 0f);
                uv[i] = new Vector2((float)x / xSize, (float)y / ySize);
            }

        // t は、一マスごとに 6 ずつ進む書き込み位置
        for (int y = 0, t = 0; y < ySize; y++)
            for (int x = 0; x < xSize; x++, t += 6)
            {
                // マスの左下の番号を決めると、残りの三つは足し算で求まる
                int i = y * (xSize + 1) + x;
                triangles[t] = i;
                triangles[t + 1] = i + xSize + 1;
                triangles[t + 2] = i + 1;
                triangles[t + 3] = i + 1;
                triangles[t + 4] = i + xSize + 1;
                triangles[t + 5] = i + xSize + 2;
            }
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector2
{
    public float x, y;

    public Vector2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
}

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
