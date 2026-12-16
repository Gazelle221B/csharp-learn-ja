// 中央から端までの長さです。縦と横で違います。
float extentsX = 5f;
float extentsY = 3f;

foreach (float x in new[] { 5.2f, -9.6f, 5f, -5f, -2.5f })
    Show("横", x, Wrap(x, extentsX));
foreach (float y in new[] { 3.4f, -4.1f, 2.9f })
    Show("縦", y, Wrap(y, extentsY));

static float Wrap(float value, float extents)
{
    // 端から端までの幅は、extents の 2 倍
    if (value > extents) return value - 2f * extents;
    if (value < -extents) return value + 2f * extents;
    return value;
}

static void Show(string axis, float before, float after)
{
    Console.WriteLine(FormattableString.Invariant(
        $"{axis} {before:F1} → {after:F1}"));
}
