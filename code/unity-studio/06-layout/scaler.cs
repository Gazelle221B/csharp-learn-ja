// 基準は縦長の 640 × 960。横にして 960 × 640 になった
foreach (double match in new[] { 0.0, 0.5, 1.0 })
{
    double byWidth = Math.Log2(960 / 640.0);
    double byHeight = Math.Log2(640 / 960.0);
    double mixed = byWidth + (byHeight - byWidth) * match;
    double scale = Math.Pow(2, mixed);
    Console.WriteLine(FormattableString.Invariant(
        $"Match {match:0.0}: {scale:0.00} 倍、幅 100 → {100 * scale:0}"));
}
