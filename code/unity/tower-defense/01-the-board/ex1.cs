// 横 4 枚、縦 5 枚の盤面です。
int width = 4;
int height = 5;

foreach (int index in new[] { 0, 6, 9, 19 })
{
    int column = index % width;
    int row = index / width;

    // 左右の端が同じだけ離れるように、端から端の半分を引く
    float x = column - (width - 1) * 0.5f;
    float z = row - (height - 1) * 0.5f;

    Console.WriteLine(FormattableString.Invariant(
        $"番号 {index}: X {x:F1}、Z {z:F1}"));
}
