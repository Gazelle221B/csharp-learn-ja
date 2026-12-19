Fxaa normal = new Fxaa(0.0833f, 0.166f, 0.75f);
Color black = new Color(0, 0, 0), red = new Color(1, 0, 0);

Console.WriteLine("[比べる明るさ αへ保存/緑]");
ShowLuma("本文の灰色", new Color(0.25f, 0.25f, 0.25f));
ShowLuma("赤", red);
ShowLuma("緑", new Color(0, 1, 0));
ShowLuma("青", new Color(0, 0, 1));
ShowLuma("橙", new Color(0.8f, 0.4f, 0.2f));
ShowLuma("範囲の外", new Color(3, 0.5f, -1));

Console.WriteLine("[差と、加工するか]");
Around sample = new Around(0.5f, 0.8f, 0.6f, 0.4f, 0.5f, 0, 0, 0, 0);
Show("本文の例", normal, sample);
Show("中央が最大", normal, sample with { Middle = 0.9f });
Show("中央が最小", normal, sample with { Middle = 0.1f });
Show("右と左の差", normal,
    new Around(0.5f, 0.5f, 0.9f, 0.5f, 0.2f, 0, 0, 0, 0));
Show("課題1", normal, Around.Flat(0.75f) with { Up = 0.8f });
Show("暗い所の差0.05", normal, Around.Flat(0.05f) with { Up = 0.1f });
Show("暗い所の差0.1", normal, Around.Flat(0.1f) with { Up = 0.2f });
Show("明るい所の差0.1", normal, Around.Flat(0.9f) with { Up = 0.8f });
Show("斜めだけ違う", normal, Around.Flat(0.5f) with { UpRight = 1 });
Fxaa exact = new Fxaa(0.0625f, 0.125f, 0.75f);
Show("相対の境目と同じ", exact, Around.Flat(1) with { Left = 0.875f });
Show("固定の境目と同じ", exact, Around.Flat(0.25f) with
    { Down = 0.1875f });
Show("左だけ明るい", normal, Around.Flat(0.65625f) with
    { Left = 0.78125f });
Show("右だけ暗い", normal, Around.Flat(0.5f) with { Right = 0.25f });
Show("境目0で差もない", new Fxaa(0, 0, 0.75f), Around.Flat(0.5f));

Console.WriteLine("[混ぜる量]");
Around near = new Around(0.25f, 0.75f, 0.5f, 0.25f, 0.5f,
    0.5f, 0.5f, 0.5f, 0.5f);
ShowBlend("本文の例", normal, near);
ShowBlend("強さ0.4", normal with { Strength = 0.4f }, near);
ShowBlend("強さ0", normal with { Strength = 0 }, near);
ShowBlend("細い縦線", normal, new Around(0.9f, 0.9f, 0.2f, 0.9f, 0.2f,
    0.2f, 0.2f, 0.2f, 0.2f));
ShowBlend("斜めだけ明るい", normal, new Around(0.2f, 0.2f, 0.2f, 0.4f,
    0.2f, 0.6f, 0.2f, 0.2f, 0.4f));
ShowBlend("一点だけ明るい", normal, Around.Flat(0.1f) with { Middle = 1 });
ShowBlend("斜めが平均を動かす", normal, new Around(0.1f, 0.3f, 0.1f, 0.1f,
    0.1f, 1, 1, 1, 1));

Console.WriteLine("[赤と黒の境目]");
foreach (bool keepAlpha in new[] { false, true })
{
    float dark = Fxaa.GetLuma(black, keepAlpha);
    float bright = Fxaa.GetLuma(red, keepAlpha);
    Show(keepAlpha ? "Keep Alphaオン" : "Keep Alphaオフ", normal,
        Around.Flat(dark) with { Right = bright });
}

static void ShowLuma(string name, Color color)
{
    float luma = Fxaa.GetLuma(color, false);
    Print($"{name} {luma:F3} {Fxaa.GetLuma(color, true):F3}");
}

static void Show(string name, Fxaa fxaa, Around luma)
{
    string result = fxaa.NeedsBlend(luma) ? "調べる" : "飛ばす";
    Console.WriteLine(name);
    Print($" 差{luma.GetRange():F4} {result}");
}

static void ShowBlend(string name, Fxaa fxaa, Around luma)
{
    Console.WriteLine(name);
    Print($" {fxaa.GetSubpixelBlend(luma):F4}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 中央と、そのまわりの八画素の明るさ
record Around(float Middle, float Up, float Right, float Down, float Left,
    float UpRight, float DownRight, float DownLeft, float UpLeft)
{
    public static Around Flat(float luma) =>
        new Around(luma, luma, luma, luma, luma, luma, luma, luma, luma);

    public float GetHighest()
    {
        return MathF.Max(Middle,
            MathF.Max(MathF.Max(Up, Down), MathF.Max(Left, Right)));
    }

    public float GetRange()
    {
        float lowest = MathF.Min(Middle,
            MathF.Min(MathF.Min(Up, Down), MathF.Min(Left, Right)));
        return GetHighest() - lowest;
    }
}

// FixedThreshold と RelativeThreshold は境目、Strength は混ぜる強さ
record Fxaa(float FixedThreshold, float RelativeThreshold, float Strength)
{
    static float Luminance(Color c) =>
        c.R * 0.2126729f + c.G * 0.7151522f + c.B * 0.0721750f;

    // keepAlpha は、α を透明さとして残すとき true
    public static float GetLuma(Color color, bool keepAlpha)
    {
        if (keepAlpha) return color.G;
        Color clamped = new Color(Math.Clamp(color.R, 0, 1),
            Math.Clamp(color.G, 0, 1), Math.Clamp(color.B, 0, 1));
        return MathF.Sqrt(Luminance(clamped));
    }

    public bool NeedsBlend(Around luma)
    {
        float range = luma.GetRange();
        float relative = luma.GetHighest() * RelativeThreshold;
        return range > 0 && range >= MathF.Max(FixedThreshold, relative);
    }

    public float GetSubpixelBlend(Around luma)
    {
        float sides = luma.Up + luma.Right + luma.Down + luma.Left;
        float corners = luma.UpRight + luma.DownRight
            + luma.DownLeft + luma.UpLeft;
        float average = (2 * sides + corners) / 12;
        float difference = MathF.Abs(average - luma.Middle);
        float t = Math.Clamp(difference / luma.GetRange(), 0, 1);
        float smooth = t * t * (3 - 2 * t);
        return smooth * smooth * Strength;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B);
