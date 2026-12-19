Lens lens = new Lens(6, 3, 4);
Console.WriteLine("[大きさ4]");
foreach (float depth in new[] { 1, 3, 4.5f, 6, 7.5f, 8.1f, 9, 12 })
    Show(lens, depth);
Console.WriteLine("[大きさ2]");
Show(lens with { BokehRadius = 2 }, 7.5f);
Console.WriteLine("[大きさ0]");
foreach (float depth in new[] { 3, 12 })
    Show(lens with { BokehRadius = 0 }, depth);
Console.WriteLine("[範囲1]");
foreach (float depth in new[] { 5.4f, 6.8f, 7.5f })
    Show(lens with { FocusRange = 1 }, depth);

static void Show(Lens lens, float depth)
{
    float coc = lens.GetCoC(depth);
    // 0 を足して、負の 0 を 0 にそろえる
    Print($"奥行き{depth:F1} {coc + 0:F2}");
    Console.WriteLine($"  {lens.ToColor(coc)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Lens(float FocusDistance, float FocusRange, float BokehRadius)
{
    public float GetCoC(float depth)
    {
        float coc = (depth - FocusDistance) / FocusRange;
        return Math.Clamp(coc, -1, 1) * BokehRadius;
    }

    public Color ToColor(float coc)
    {
        float c = coc / MathF.Max(BokehRadius, 0.0001f);
        return c < 0 ? new Color(-c, 0, 0) : new Color(c, c, c);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public override string ToString() =>
        FormattableString.Invariant($"{R + 0:F2},{G + 0:F2},{B + 0:F2}");
}
