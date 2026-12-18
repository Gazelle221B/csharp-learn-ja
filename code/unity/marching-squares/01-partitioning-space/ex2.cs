Vector2 origin = new Vector2(1.5f, 0.5f);
foreach (int cellType in new[] { 2, 9, 12, 14 }) ShowDetail(cellType);

// 面積は、−Z 側から見て時計回りの三角形を正、逆回りを負として足す
Console.WriteLine("[全16通り 点・枚・面積]");
for (int cellType = 0; cellType < 16; cellType++)
{
    VoxelGrid grid = new VoxelGrid();
    grid.TriangulateCell(cellType, origin);
    Console.WriteLine($"{cellType}: {grid.vertices.Count} "
        + $"{grid.triangles.Count / 3} {grid.GetArea()}");
}

void ShowDetail(int cellType)
{
    VoxelGrid grid = new VoxelGrid();
    grid.TriangulateCell(cellType, origin);
    Console.WriteLine($"[{cellType} 番]");
    for (int i = 0; i < grid.vertices.Count; i++)
        Console.WriteLine($"{i}: {grid.vertices[i]}");
    for (int i = 0; i < grid.triangles.Count; i += 3)
        Console.WriteLine($"三角形 {grid.triangles[i]}"
            + $" {grid.triangles[i + 1]} {grid.triangles[i + 2]}");
}

class VoxelGrid
{
    public readonly List<Vector2> vertices = [];
    public readonly List<int> triangles = [];

    // origin は、セルの左下の隅 a の位置。セルの幅は 1
    public void TriangulateCell(int cellType, Vector2 origin)
    {
        float x = origin.x, y = origin.y;
        Vector2 a = new Vector2(x, y);
        Vector2 b = new Vector2(x + 1f, y);
        Vector2 c = new Vector2(x, y + 1f);
        Vector2 d = new Vector2(x + 1f, y + 1f);
        // 四つの辺の中点
        Vector2 bottom = new Vector2(x + 0.5f, y);
        Vector2 top = new Vector2(x + 0.5f, y + 1f);
        Vector2 left = new Vector2(x, y + 0.5f);
        Vector2 right = new Vector2(x + 1f, y + 0.5f);

        switch (cellType)
        {
            case 1: AddTriangle(a, left, bottom); break;
            case 3: AddQuad(a, left, right, b); break;
            case 4: AddTriangle(c, top, left); break;
            case 5: AddQuad(a, c, top, bottom); break;
            case 6:
                AddTriangle(b, bottom, right);
                AddTriangle(c, top, left);
                break;
            case 7: AddPentagon(a, c, top, right, b); break;
            case 8: AddTriangle(d, right, top); break;
            case 10: AddQuad(bottom, top, d, b); break;
            case 11: AddPentagon(b, a, left, top, d); break;
            case 13: AddPentagon(c, d, right, bottom, a); break;
            case 15: AddQuad(a, c, d, b); break;
            case 2: AddTriangle(b, bottom, right); break;
            case 9:
                AddTriangle(a, left, bottom);
                AddTriangle(d, right, top);
                break;
            case 12: AddQuad(left, c, d, right); break;
            case 14: AddPentagon(d, b, bottom, left, c); break;
        }
    }

    void AddTriangle(Vector2 a, Vector2 b, Vector2 c)
    {
        int index = vertices.Count;
        vertices.AddRange([a, b, c]);
        triangles.AddRange([index, index + 1, index + 2]);
    }

    void AddQuad(Vector2 a, Vector2 b, Vector2 c, Vector2 d)
    {
        int index = vertices.Count;
        vertices.AddRange([a, b, c, d]);
        triangles.AddRange([index, index + 1, index + 2]);
        triangles.AddRange([index, index + 2, index + 3]);
    }

    void AddPentagon(Vector2 a, Vector2 b, Vector2 c, Vector2 d, Vector2 e)
    {
        int index = vertices.Count;
        vertices.AddRange([a, b, c, d, e]);
        triangles.AddRange([index, index + 1, index + 2]);
        triangles.AddRange([index, index + 2, index + 3]);
        triangles.AddRange([index, index + 3, index + 4]);
    }

    public string GetArea()
    {
        float area = 0f;
        for (int i = 0; i < triangles.Count; i += 3)
        {
            Vector2 p = vertices[triangles[i]];
            Vector2 q = vertices[triangles[i + 1]];
            Vector2 r = vertices[triangles[i + 2]];
            area += (q.y - p.y) * (r.x - p.x) - (q.x - p.x) * (r.y - p.y);
        }
        // ここまでは平行四辺形の面積なので、半分にする
        return FormattableString.Invariant($"{area / 2f:F3}");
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

    public override string ToString() =>
        FormattableString.Invariant($"{x:F2} {y:F2}");
}
