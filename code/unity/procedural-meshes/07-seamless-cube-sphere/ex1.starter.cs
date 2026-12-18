// 解像度、面の番号、列の番号、段の番号の順です。
ShowCount(1);
ShowCount(2);
ShowCount(5);
Console.WriteLine("[解像度 2]");
ShowIndex(2, 0, 0, 0);
ShowIndex(2, 0, 1, 0);
ShowIndex(2, 3, 1, 1);
ShowIndex(2, 5, 1, 1);
Console.WriteLine("[解像度 5]");
ShowIndex(5, 2, 3, 4);

static int GetVertexCount(int resolution)
{
    // TODO: 六面の頂点と、対角の端の二点を合わせた数を返す
    return 0;
}

static int GetVertexIndex(int resolution, int side, int column, int row)
{
    // TODO: 端の二点、前の面、前の列を飛ばした番号を返す
    return 0;
}

static void ShowCount(int resolution) => Console.WriteLine(
    $"解像度 {resolution}: {GetVertexCount(resolution)} 個");

static void ShowIndex(int resolution, int side, int column, int row)
{
    int index = GetVertexIndex(resolution, side, column, row);
    Console.WriteLine($"面 {side} 列 {column} 段 {row}: {index}");
}
