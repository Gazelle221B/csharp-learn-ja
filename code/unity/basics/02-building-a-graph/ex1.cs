int resolution = 10;

// 2f と書いて、小数のまま割る
float step = 2f / resolution;
Console.WriteLine(FormattableString.Invariant(
    $"{resolution} 個に分けた 1 区間の幅 {step:F1}"));

// 最初、その次、最後の立方体だけを調べる
foreach (int i in new[] { 0, 1, 9 })
{
    // 0.5 を足して区間の真ん中にし、左端の -1 から数える
    float x = (i + 0.5f) * step - 1f;
    Console.WriteLine(FormattableString.Invariant($"{i} 番目の X {x:F1}"));
}
