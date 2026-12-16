// 横の枚数、縦の枚数、位置を調べるタイルの番号です。
ShowTiles(4, 5, new[] { 0, 6, 9, 19 });
ShowTiles(6, 4, new[] { 0, 10, 23 });

static void ShowTiles(int width, int height, int[] indices)
{
    Console.WriteLine($"横 {width} 枚、縦 {height} 枚");
    foreach (int index in indices)
    {
        int column = index % width;
        int row = index / width;

        // TODO: 盤面の中心が原点になる、タイルの X と Z を求める
        float x = 0f;
        float z = 0f;

        Console.WriteLine(FormattableString.Invariant(
            $"番号 {index}: X {x:F1}、Z {z:F1}"));
    }
}
