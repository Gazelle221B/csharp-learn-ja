Show(0, 8);
Show(7, 8);
Show(8, 8);
Show(46, 8);
Show(63, 8);
Show(12, 5);
Show(24, 5);

// 全部の箱を調べ、住所が重ならないことを確かめる
foreach (int resolution in new[] { 8, 5 })
{
    (int u, int v)[] all = Enumerable.Range(0, resolution * resolution)
        .Select(i => GetAddress(i, resolution)).ToArray();
    Console.WriteLine($"[解像度 {resolution} の全部]");
    Console.WriteLine($"違う住所 {all.Distinct().Count()} 個");
    Console.WriteLine(FormattableString.Invariant(
        $"u は {all.Min(a => a.u)} 〜 {all.Max(a => a.u)}"));
    Console.WriteLine(FormattableString.Invariant(
        $"v は {all.Min(a => a.v)} 〜 {all.Max(a => a.v)}"));
}

static void Show(int i, int resolution)
{
    (int u, int v) = GetAddress(i, resolution);
    Console.WriteLine(FormattableString.Invariant(
        $"{resolution} 列の {i} 番: {u} {v}"));
}

static (int u, int v) GetAddress(int i, int resolution)
{
    float invResolution = 1f / resolution;
    // 0.0001 は、行の先頭が計算の誤差で前の行へ落ちるのを防ぐ
    float rows = invResolution * i + 0.0001f;
    int v = (int)MathF.Floor(rows);
    int u = i - resolution * v;
    return (u - resolution / 2, v - resolution / 2);
}
