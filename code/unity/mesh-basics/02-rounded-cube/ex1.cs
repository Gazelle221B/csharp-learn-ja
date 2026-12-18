// 幅、高さ、奥行きの順です。
Show(6, 4, 5);
Show(2, 3, 4);
Show(5, 2, 3);

static int GetRing(int xSize, int zSize)
{
    return (xSize + zSize) * 2;
}

static int GetVertexCount(int xSize, int ySize, int zSize)
{
    int ring = GetRing(xSize, zSize);
    return ring * (ySize + 1) + (xSize - 1) * (zSize - 1) * 2;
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
