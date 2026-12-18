// 幅、高さ、奥行きの順です。
Show(6, 4, 5);
Show(2, 3, 4);
Show(5, 2, 3);

static int GetRing(int xSize, int zSize)
{
    // TODO: 一段の輪をつくる頂点の数を返す
    return 0;
}

static int GetVertexCount(int xSize, int ySize, int zSize)
{
    int ring = GetRing(xSize, zSize);
    // TODO: 積んだ輪の頂点と、上下の蓋の内側の頂点を足す
    return ring;
}

static void Show(int xSize, int ySize, int zSize)
{
    int corners = 8;
    int edges = (xSize + ySize + zSize - 3) * 4;
    int faces = ((xSize - 1) * (ySize - 1) + (xSize - 1) * (zSize - 1)
        + (ySize - 1) * (zSize - 1)) * 2;

    Console.WriteLine($"[幅{xSize}・高さ{ySize}・奥行き{zSize}]");
    Console.WriteLine($"一段の輪 {GetRing(xSize, zSize)} 個");
    Console.WriteLine($"輪と蓋 {GetVertexCount(xSize, ySize, zSize)} 個");
    Console.WriteLine($"角と辺と面 {corners + edges + faces} 個");
}
