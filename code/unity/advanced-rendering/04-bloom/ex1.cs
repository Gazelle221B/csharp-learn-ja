Color red = new Color(1.2f, 0.24f, 0.48f), green = new Color(0.4f, 2, 1);
Color blue = new Color(0.16f, 0.32f, 0.8f), black = new Color(0, 0, 0);

foreach (float soft in new[] { 0, 0.5f })
{
    Filter filter = Filter.Create(1, soft);
    Print($"[やわらかさ{soft:F1}]");
    Print($"始まり{filter.Start:F2} 幅{filter.Width:F2}");
    foreach (float x in new[] { 0.4f, 0.8f, 1, 1.2f, 1.5f, 2 })
        Print($"明るさ{x:F1} {filter.Prefilter(new Color(x, x, x)).R:F3}");
    Console.WriteLine($"赤 {filter.Prefilter(red)}");
    Console.WriteLine($"緑 {filter.Prefilter(green)}");
    Console.WriteLine($"青 {filter.Prefilter(blue)}");
    Console.WriteLine($"黒 {filter.Prefilter(black)}");
}

Filter high = Filter.Create(2, 0.5f);
Console.WriteLine("[しきい値2 やわらかさ0.5]");
Print($"始まり{high.Start:F2} 幅{high.Width:F2}");
Print($"明るさ2.0 {high.Prefilter(new Color(2, 2, 2)).R:F3}");

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Filter(float Threshold, float Start, float Width, float Scale)
{
    const float Tiny = 0.00001f;

    public static Filter Create(float threshold, float soft)
    {
        float knee = threshold * soft;
        return new Filter(threshold, threshold - knee, 2 * knee,
            0.25f / (knee + Tiny));
    }

    public Color Prefilter(Color color)
    {
        float brightness = MathF.Max(color.R, MathF.Max(color.G, color.B));
        float soft = Math.Clamp(brightness - Start, 0, Width);
        soft = soft * soft * Scale;
        float kept = MathF.Max(soft, brightness - Threshold);
        return color * (kept / MathF.Max(brightness, Tiny));
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
