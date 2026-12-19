Color blue = new Color(0.2f, 0.4f, 0.8f), dark = new Color(0.1f, 0.2f, 0.3f);
Color orange = new Color(1, 0.5f, 0.1f);

Console.WriteLine("[露出]");
foreach (float exposure in new[] { 0, 1, -1, 0.5f })
    Show($"{exposure:F1}", Grading.ApplyExposure(blue, exposure));
Show($"課題1 2.0", Grading.ApplyExposure(dark, 2));

Console.WriteLine("[コントラスト]");
foreach (float contrast in new[] { 0, 60, 100, -40, -100 })
    Show($"{contrast:F0}", Grading.ApplyContrast(orange, contrast));

Console.WriteLine("[彩度]");
foreach (float saturation in new[] { 0, -100, -50, 100 })
    Show($"{saturation:F0}", Grading.ApplySaturation(orange, saturation));

Console.WriteLine("[順に使う]");
Settings none = new Settings(0, 0, new Color(1, 1, 1), 0);
Show($"変化なし", Grading.Apply(blue, none));
Show($"暖色を掛ける", Grading.Apply(blue,
    none with { Filter = new Color(1, 0.8f, 0.5f) }));
Show($"全部", Grading.Apply(blue,
    new Settings(1, 30, new Color(1, 0.8f, 0.5f), 40)));
Show($"暗い所を締める", Grading.Apply(new Color(0.01f, 0.3f, 0.05f),
    none with { Contrast = 100, Saturation = -60 }));

// 小数点や負の符号が、環境で変わらないように表示する
static void Show(FormattableString name, Color color)
{
    Console.WriteLine(FormattableString.Invariant(name));
    Console.WriteLine(FormattableString.Invariant(
        $" {color.R:F3} {color.G:F3} {color.B:F3}"));
}

// Contrast と Saturation は −100〜100。Filter は Linear の色
record Settings(float Exposure, float Contrast, Color Filter,
    float Saturation);

static class Grading
{
    const float MidGray = 0.4135884f; // Log C での、中間の目盛り

    // 強い光ほど目盛りが詰まる Log C へ直す式と、元へ戻す式
    static float ToLogC(float value) => 0.244161f
        * MathF.Log10(MathF.Max(5.555556f * value + 0.047996f, 0))
        + 0.386036f;
    static float ToLinear(float value) =>
        (MathF.Pow(10, (value - 0.386036f) / 0.244161f) - 0.047996f)
        / 5.555556f;

    // 目で感じる明るさ（輝度）
    static float Luminance(Color color) => color.R * 0.2126729f
        + color.G * 0.7151522f + color.B * 0.0721750f;

    public static Color ApplyExposure(Color color, float exposure)
    {
        float scale = MathF.Pow(2, exposure);
        return color.Map(value => value * scale);
    }

    public static Color ApplyContrast(Color color, float contrast)
    {
        float scale = contrast * 0.01f + 1;
        return color.Map(value =>
            ToLinear((ToLogC(value) - MidGray) * scale + MidGray));
    }

    public static Color ApplySaturation(Color color, float saturation)
    {
        float gray = Luminance(color);
        float scale = saturation * 0.01f + 1;
        return color.Map(value =>
            MathF.Max((value - gray) * scale + gray, 0));
    }

    public static Color Apply(Color color, Settings settings)
    {
        color = ApplyExposure(color, settings.Exposure);
        color = ApplyContrast(color, settings.Contrast);
        color = color * settings.Filter;
        color = color.Map(value => MathF.Max(value, 0));
        return ApplySaturation(color, settings.Saturation);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    // 三つの成分を、同じ式で一つずつ変える
    public Color Map(Func<float, float> change) =>
        new Color(change(R), change(G), change(B));
    public static Color operator *(Color a, Color b) =>
        new Color(a.R * b.R, a.G * b.G, a.B * b.B);
}
