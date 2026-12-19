Fog linear = new Fog(FogMode.Linear, 1, 11, 0);
Fog exponential = new Fog(FogMode.Exponential, 0, 0, 0.15f);
Fog squared = new Fog(FogMode.ExponentialSquared, 0, 0, 0.12f);
Fog off = new Fog(FogMode.Off, 1, 11, 0.15f);

Console.WriteLine("[残る割合]");
foreach (float z in new[] { 0, 1, 1.7f, 6.7f, 11, 14 })
{
    float a = linear.GetFactor(z), b = exponential.GetFactor(z);
    float c = squared.GetFactor(z);
    Print($"z{z:F1} {a:F3} {b:F3} {c:F3}");
}

Console.WriteLine("[混ぜた色]");
Color lamp = new Color(2.4f, 0.9f, 0.1f);
Show("オフ", off, lamp, 6.7f);
Show("線形", linear, lamp, 0);
Show("線形", linear, lamp, 6.7f);
Show("線形", linear, lamp, 14);
Show("指数", exponential, lamp, 6.7f);
Show("二乗", squared, lamp, 6.7f);

static void Show(string name, Fog fog, Color color, float z)
{
    Color fogColor = new Color(0.5f, 0.6f, 0.7f);
    Console.WriteLine($"{name} {Fog.Mix(color, fogColor, fog.GetFactor(z))}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum FogMode { Off, Linear, Exponential, ExponentialSquared }

record Fog(FogMode Mode, float Start, float End, float Density)
{
    static readonly float RootLn2 = MathF.Sqrt(MathF.Log(2));

    // 物の色が残る割合
    public float GetFactor(float z)
    {
        switch (Mode)
        {
            case FogMode.Linear:
                return Math.Clamp((End - z) / (End - Start), 0, 1);
            case FogMode.Exponential:
                return MathF.Exp(-RootLn2 * Density * z);
            case FogMode.ExponentialSquared:
                float x = Density * z;
                return MathF.Exp(-(x * x));
            default:
                return 1;
        }
    }

    public static Color Mix(Color color, Color fogColor, float factor)
    {
        return color * factor + fogColor * (1 - factor);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3},{G:F3},{B:F3}");
}
