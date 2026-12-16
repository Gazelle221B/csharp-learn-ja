// 足場の高さの範囲と、隣り合う続きとの差の最大です。
float altitudeMin = -4f;
float altitudeMax = 7f;
float maxYDifference = 5f;

foreach (float y in new[] { 1.5f, -2.5f, 6f, 1f, 7f })
{
    // 上下それぞれで、狭い方の限界を選ぶ
    float min = MathF.Max(altitudeMin, y - maxYDifference);
    float max = MathF.Min(altitudeMax, y + maxYDifference);
    Console.WriteLine(FormattableString.Invariant(
        $"前 {y:F1}: {min:F1} 〜 {max:F1}"));
}
