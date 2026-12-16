// 横の枚数、縦の枚数、位置を調べるタイルの番号です。
ShowTiles(4, 5, new[] { 0, 6, 9, 19 });
ShowTiles(6, 4, new[] { 0, 10, 23 });
ShowTiles(5, 4, new[] { 0, 7, 19 });

static void ShowTiles(int width, int height, int[] indices)
{
    Console.WriteLine($"横 {width} 枚、縦 {height} 枚");
    foreach (int index in indices)
    {
        int column = index % width;
        int row = index / width;

        // 左右の端が同じだけ離れるように、端から端の半分を引く
        float x = column - (width - 1) * 0.5f;
        float z = row - (height - 1) * 0.5f;

        x = NormalizeZero(x);
        z = NormalizeZero(z);
        Console.WriteLine(FormattableString.Invariant(
            $"番号 {index}: X {x:F1}、Z {z:F1}"));
    }
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;
