// 横のマス数、縦のマス数の順です。
ShowCount(10, 5);
ShowCount(4, 3);
ShowCount(1, 2);

Console.WriteLine("[横4・縦3の番号]");
ShowIndex(0, 0, 4);
ShowIndex(4, 0, 4);
ShowIndex(0, 1, 4);
ShowIndex(3, 2, 4);
ShowIndex(4, 3, 4);

static int GetVertexCount(int xSize, int ySize)
{
    // TODO: 両端の点も入れて、格子全体の頂点の数を返す
    return 0;
}

static int GetVertexIndex(int x, int y, int xSize)
{
    // TODO: 左下から右へ、行ごとに数えた番号を返す
    return 0;
}

static void ShowCount(int xSize, int ySize)
{
    int count = GetVertexCount(xSize, ySize);
    Console.WriteLine($"横{xSize}・縦{ySize}: {count} 個");
}

static void ShowIndex(int x, int y, int xSize)
{
    int i = GetVertexIndex(x, y, xSize);
    Console.WriteLine($"({x}, {y}) は {i} 番");
}
