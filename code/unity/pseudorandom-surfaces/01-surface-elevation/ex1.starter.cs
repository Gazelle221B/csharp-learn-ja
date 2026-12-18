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
    // TODO: 端まで含めた一辺の点の数から求める
    return resolution * resolution;
}

static int GetTriangleCount(int resolution)
{
    // TODO: 四角 1 枚を三角形 2 枚に分ける
    return 0;
}

static int GetGroupCount(int vertexCount)
{
    // TODO: 余った点にも 1 組を使う
    return vertexCount / 4;
}

// 組が読む頂点の番号と、書き込む頂点の番号を表示する
static void ShowGroup(int group, int vertexCount)
{
    int start = group * 4;
    int last = vertexCount - 1;
    string reads = "読む", writes = "書く";
    for (int lane = 0; lane < 4; lane++)
    {
        // TODO: last を超えた欄は、末尾の点を読み、書き込みはしない
        int index = start + lane;
        bool canWrite = true;
        reads += $" {index}";
        if (canWrite) writes += $" {index}";
    }
    Console.WriteLine("最後の組");
    Console.WriteLine(reads);
    Console.WriteLine(writes);
}
