VoxelGridWall wall = new VoxelGridWall(0.5f);
// 隅 A だけが塗られたケース 1。法線は右と上を向く
wall.SetCrossings(new Vector3(1.3f, 1f, 0f), new Vector3(1f, 0f, 0f),
    new Vector3(1f, 1.4f, 0f), new Vector3(0f, 1f, 0f));
wall.AddACAB(new Vector3(1.3f, 1.4f, 0f));
wall.Show("ケース 1・角あり");

wall = new VoxelGridWall(0.5f);
// 隅 A だけが空いたケース 14。法線は空いた A の方を向く
wall.SetCrossings(new Vector3(1.3f, 1f, 0f), new Vector3(-1f, 0f, 0f),
    new Vector3(1f, 1.4f, 0f), new Vector3(0f, -1f, 0f));
wall.AddABAC(new Vector3(1.3f, 1.4f, 0f));
wall.Show("ケース 14・角あり");

class VoxelGridWall
{
    readonly float bottom;
    readonly float top = 0f;
    readonly List<Vector3> vertices = [];
    readonly List<Vector3> normals = [];
    readonly List<int> triangles = [];
    int xEdge, yEdge;

    public VoxelGridWall(float wallDepth) => bottom = wallDepth;

    // 下辺の交点と左辺の交点を、法線と一緒に登録する
    public void SetCrossings(
        Vector3 ab, Vector3 abNormal, Vector3 ac, Vector3 acNormal)
    {
        xEdge = AddPair(ab, abNormal);
        yEdge = AddPair(ac, acNormal);
    }

    // 奥と手前の頂点を足し、奥の番号を返す
    int AddPair(Vector3 point, Vector3 normal)
    {
        int index = vertices.Count;
        vertices.Add(new Vector3(point.x, point.y, bottom));
        vertices.Add(new Vector3(point.x, point.y, top));
        normals.Add(normal);
        normals.Add(normal);
        return index;
    }

    void AddSection(int a, int b)
    {
        triangles.AddRange([a, b, b + 1]);
        triangles.AddRange([a, b + 1, a + 1]);
    }

    void AddSection(int a, int b, Vector3 extraPoint)
    {
        int p = AddPair(extraPoint, normals[a]);
        AddSection(a, p);
        p = AddPair(extraPoint, normals[b]);
        AddSection(p, b);
    }

    // 左辺から下辺へ進む
    public void AddACAB(Vector3 extraPoint) =>
        AddSection(yEdge, xEdge, extraPoint);

    // 下辺から左辺へ進む
    public void AddABAC(Vector3 extraPoint) =>
        AddSection(xEdge, yEdge, extraPoint);

    public void Show(string title)
    {
        Console.WriteLine($"[{title}]");
        Console.WriteLine($"頂点 {vertices.Count}・法線 {normals.Count}");
        if (vertices.Count == 0 || vertices.Count != normals.Count) return;
        for (int i = 0; i < vertices.Count; i++)
        {
            Vector3 v = vertices[i], n = normals[i];
            Console.WriteLine(FormattableString.Invariant(
                $"{i}: {v.x:F1} {v.y:F1} {v.z:F1} / {n.x:F1} {n.y:F1}"));
        }
        int outward = 0;
        for (int i = 0; i < triangles.Count; i += 3)
        {
            int p = triangles[i], q = triangles[i + 1], r = triangles[i + 2];
            Console.WriteLine($"三角形 {p} {q} {r}");
            if (IsOutward(p, q, r)) outward++;
        }
        Console.WriteLine($"外向き {outward} 枚");
    }

    // 三角形の表と、三つの頂点の法線が同じ側を向くか
    bool IsOutward(int i, int j, int k)
    {
        Vector3 p = vertices[i], q = vertices[j], r = vertices[k];
        float x = (q.y - p.y) * (r.z - p.z) - (q.z - p.z) * (r.y - p.y);
        float y = (q.z - p.z) * (r.x - p.x) - (q.x - p.x) * (r.z - p.z);
        return new[] { i, j, k }.All(
            index => x * normals[index].x + y * normals[index].y > 0.0001f);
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
