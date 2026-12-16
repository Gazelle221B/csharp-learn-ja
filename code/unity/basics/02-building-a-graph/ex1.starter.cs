int resolution = 10;

// TODO: 長さ 2 の範囲を等分した、1 区間の幅を求める
float step = 0f;
Console.WriteLine(FormattableString.Invariant(
    $"{resolution} 個に分けた 1 区間の幅 {step:F1}"));

// 最初、その次、最後の立方体だけを調べる
foreach (int i in new[] { 0, 1, 9 })
{
    // TODO: i 番目の立方体の中心の X を求める
    float x = 0f;
    Console.WriteLine(FormattableString.Invariant($"{i} 番目の X {x:F1}"));
}
