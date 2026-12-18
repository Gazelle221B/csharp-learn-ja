foreach (int resolution in new[] { 1, 2, 3 })
{
    SharedCubeSphere sphere = new SharedCubeSphere(resolution);
    for (int i = 0; i < 6 * resolution; i++) sphere.Execute(i);

    Console.WriteLine($"[解像度 {resolution}]");
    if (resolution < 3)
    {
        sphere.ShowColumn(0, 0);
        sphere.ShowColumn(3, resolution - 1);
    }
    Console.WriteLine($"三角形 {sphere.triangles.Length} 枚");
    Console.WriteLine($"閉じた辺 {sphere.CountClosedEdges()}"
        + $" / {sphere.triangles.Length * 3 / 2}");
}

class SharedCubeSphere
{
    readonly int resolution;
    public readonly int3[] triangles;

    public SharedCubeSphere(int resolution)
    {
        this.resolution = resolution;
        triangles = new int3[12 * resolution * resolution];
    }

    public void Execute(int i)
    {
        int u = i / 6;
        Side side = GetSide(i - 6 * u);
        int column = resolution * side.id + u;
        int vi = resolution * column + 2, ti = 2 * resolution * column;
        bool firstColumn = u == 0, lastColumn = u == resolution - 1;
        // 最小側の端(番号 0)に触れる列か
        bool atMinimum = firstColumn && side.TouchesMinimumPole;
        int faceSize = resolution * resolution;

        // 左の下の点。端に触れる列だけ、番号 0 を使う
        int left = atMinimum ? 0 : vi - resolution;
        // 左の上の点。端に触れる列では、隣の面の先頭にある
        int leftUp = atMinimum ? vi + side.seamStep * faceSize
            : vi - resolution + 1;
        if (resolution == 1 && firstColumn && !atMinimum)
            leftUp = vi + side.seamStep;
        triangles[ti++] = new int3(vi, left, leftUp);

        // 隣の面が 90 度回っている所では、一点ではなく一列ずつ進む
        int step = atMinimum ? resolution : 1;
        int lastStep = atMinimum ? resolution
            : !firstColumn && !side.TouchesMinimumPole
                ? resolution * ((side.seamStep + 1) * resolution - u - 1) + u + 1
                : (side.seamStep + 1) * faceSize - resolution + 1;
        for (int v = 1; v < resolution; v++)
        {
            vi++;
            left = leftUp;
            leftUp += v == resolution - 1 ? lastStep : step;
            triangles[ti++] = new int3(vi - 1, left, vi);
            triangles[ti++] = new int3(vi, left, leftUp);
        }

        // 最後の三角形の右上。最大側の端では、番号 1 で閉じる
        int rightUp = side.TouchesMinimumPole ? leftUp + resolution
            : lastColumn ? 1 : leftUp + 1;
        triangles[ti] = new int3(vi, leftUp, rightUp);
    }

    static Side GetSide(int id) => new Side(id, id < 2 ? 4 : -2);

    public void ShowColumn(int side, int u)
    {
        Console.WriteLine($"面 {side} の列 {u}");
        int first = 2 * resolution * (resolution * side + u);
        for (int i = first; i < first + 2 * resolution; i++)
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

class Side
{
    public readonly int id;
    // 左隣の点を持つ面まで、面をいくつ進むか
    public readonly int seamStep;
    public bool TouchesMinimumPole => id % 2 == 0;

    public Side(int id, int seamStep)
    {
        this.id = id;
        this.seamStep = seamStep;
    }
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
}
