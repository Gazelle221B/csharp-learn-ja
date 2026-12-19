Color copied = new Color(0.114f, 0.1f, 0.08f);
Color urp = new Color(0.9f, 0.9f, 0.9f);
Color gray = new Color(0.5f, 0.4f, 0.2f);
Pixel sunny = new Pixel("日なた", 6, copied, urp, gray, 0.7f, 1, true);

Console.WriteLine("[主光源]");
Pixel[] pixels =
{
    sunny,
    sunny with { Name = "影の中", Shadow = 0 },
    sunny with { Name = "影の端", Shadow = 0.25f },
    sunny with { Name = "受けない", Shadow = 0, ReceiveShadows = false },
    sunny with { Name = "背中", Facing = -0.4f },
    sunny with { Name = "空", Depth = Pixel.Far }
};
foreach (Pixel pixel in pixels)
{
    Console.WriteLine(pixel.Name);
    Console.WriteLine($"  {pixel.Shade(new Color(1.5f, 1.4f, 1.2f))}");
}

Console.WriteLine("[点光源]");
PointLight light = new PointLight(10, 5);
foreach (float depth in new[] { 4, 5, 5.5f, 14.5f, 15, 16 })
    Show(light, 0, depth);
Show(light, 2, 5.7f);
foreach (float depth in new[] { 5.5f, 6.5f, 13.5f, 14.5f })
    Show(light, 3, depth);
Show(light, 5, 10);
Show(light, 6, 10);
Console.WriteLine("[球の中]");
PointLight near = new PointLight(2, 5);
Show(near, 0, 1);
Show(near, 0, 6.5f);
Show(near, 0, 7.5f);

static void Show(PointLight light, float offset, float depth) =>
    Print($"ずれ{offset:F0} 深度{depth:F1} {light.Mark(offset, depth)}");

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Pixel(string Name, float Depth, Color Copied, Color Screen,
    Color Albedo, float Facing, float Shadow, bool ReceiveShadows)
{
    public const float Far = 50; // 何も描かれていない画素の深度

    public Color Shade(Color light)
    {
        if (Depth == Far) return Copied;
        float shadow = ReceiveShadows ? Shadow : 1;
        return Copied + Albedo * light * (MathF.Max(Facing, 0) * shadow);
    }
}

record PointLight(float Depth, float Range)
{
    public string Mark(float offset, float surfaceDepth)
    {
        if (offset >= Range) return "候補外";
        float half = MathF.Sqrt(Range * Range - offset * offset);
        float front = Depth - half;
        float back = Depth + half;
        bool inside = surfaceDepth > front && surfaceDepth < back;
        return inside ? "照らす" : "印なし";
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, Color b) =>
        new Color(a.R * b.R, a.G * b.G, a.B * b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
