// 横 4 枚、縦 5 枚の盤面です。
int width = 4;
int height = 5;

foreach (int index in new[] { 0, 6, 9, 19 })
{
    int column = index % width;
    int row = index / width;

    // TODO: 盤面の中心が原点になる、タイルの X と Z を求める
    float x = 0f;
    float z = 0f;

    Console.WriteLine(FormattableString.Invariant(
        $"番号 {index}: X {x:F1}、Z {z:F1}"));
}
