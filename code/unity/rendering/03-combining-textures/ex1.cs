Color main = new Color(0.6f, 0.4f, 0.8f, 0.5f);
Color tint = new Color(1, 0.5f, 1, 0.8f);

foreach (bool linear in new[] { false, true })
{
    Console.WriteLine(linear ? "[Linear]" : "[Gamma]");
    Show(new Color(0.5f, 0.5f, 0.5f, 1), linear);
    Show(new Color(0.25f, 0.5f, 0.75f, 0.3f), linear);
}

Console.WriteLine("[段ごとの細部]");
foreach (int mip in new[] { 0, 1, 2, 3, 4 })
    Print($"{mip} {Detail.Fade(0.2f, mip):F3} {Detail.Fade(0.8f, mip):F3}");

void Show(Color detail, bool linear)
{
    Color color = Detail.Shade(Detail.Read(main, linear),
        Detail.Read(tint, linear), Detail.Read(detail, linear), linear);
    Print($"細部 {detail.R},{detail.G},{detail.B}");
    Print($"中 {color}");
    Print($"外 {Detail.ToScreen(color, linear)}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Detail
{
    // 画像や Tint の色を、シェーダーの中の値にする
    public static Color Read(Color color, bool linear)
    {
        if (!linear) return color;
        return new Color(ToLinear(color.R), ToLinear(color.G),
            ToLinear(color.B), color.A);
    }

    public static Color Shade(Color main, Color tint, Color detail, bool linear)
    {
        float times = linear ? 4.59479380f : 2;
        return new Color(
            main.R * tint.R * detail.R * times,
            main.G * tint.G * detail.G * times,
            main.B * tint.B * detail.B * times,
            main.A * tint.A);
    }

    // 段 0 は元の値、段 3 から先は 128 の灰色
    public static float Fade(float value, int mip)
    {
        float t = Math.Clamp(mip / 3f, 0, 1);
        return value + (128f / 255 - value) * t;
    }

    // sRGB の値を、光の量に比例する値に直す
    static float ToLinear(float x) =>
        x <= 0.04045f ? x / 12.92f : MathF.Pow((x + 0.055f) / 1.055f, 2.4f);

    // 画面へ出す値。0〜1 に収め、Linear なら sRGB へ戻す
    public static Color ToScreen(Color color, bool linear)
    {
        float Convert(float x)
        {
            x = Math.Clamp(x, 0, 1);
            if (!linear) return x;
            return x <= 0.0031308f ? x * 12.92f
                : 1.055f * MathF.Pow(x, 1 / 2.4f) - 0.055f;
        }
        return new Color(Convert(color.R), Convert(color.G), Convert(color.B),
            color.A);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B, float A)
{
    public override string ToString() => FormattableString.Invariant(
        $"{R:F3},{G:F3},{B:F3},{A:F3}");
}
