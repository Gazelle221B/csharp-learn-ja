Show(4);
Show(5);
Show(6);
Show(1);

static void Show(int resolution)
{
    int vertexCount = GetVertexCount(resolution);
    int groupCount = GetGroupCount(vertexCount);
    Console.WriteLine($"[解像度 {resolution}]");
    Console.WriteLine($"頂点 {vertexCount}");
    Console.WriteLine($"三角形 {GetTriangleCount(resolution)}");
    Console.WriteLine($"四点ずつの組 {groupCount}");
    ShowGroup(groupCount - 1, vertexCount);
}

// 隣の四角と頂点を共用する格子の、頂点の数
static int GetVertexCount(int resolution)
{
    return (resolution + 1) * (resolution + 1);
}

static int GetTriangleCount(int resolution)
{
    return 2 * resolution * resolution;
}

static int GetGroupCount(int vertexCount)
{
    return (vertexCount + 3) / 4;
}

// 組が読む頂点の番号と、書き込む頂点の番号を表示する
static void ShowGroup(int group, int vertexCount)
{
    int start = group * 4;
    int last = vertexCount - 1;
    string reads = "読む", writes = "書く";
    for (int lane = 0; lane < 4; lane++)
    {
        int index = Math.Min(start + lane, last);
        bool canWrite = start + lane <= last;
        reads += $" {index}";
        if (canWrite) writes += $" {index}";
    }
    Console.WriteLine("最後の組");
    Console.WriteLine(reads);
    Console.WriteLine(writes);
}
