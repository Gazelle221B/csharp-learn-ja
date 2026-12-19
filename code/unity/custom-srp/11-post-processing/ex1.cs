BloomThreshold half = BloomThreshold.Create(0.6f, 0.5f);
Console.WriteLine("[設定をLinearへ直す]");
ShowThreshold("境目0.6 Knee0.5", half);
ShowThreshold("境目1.0 Knee0.2", BloomThreshold.Create(1, 0.2f));

Console.WriteLine("[取り出す割合 Knee0.5]");
foreach (float x in new[] { 0.1f, 0.15f, 0.2f, 0.3f, 0.4f, 0.5f, 1 })
    ShowRatio(half, x);
Console.WriteLine("[Knee0]");
BloomThreshold hard = BloomThreshold.Create(0.6f, 0);
foreach (float x in new[] { 0.2f, 0.3f, 0.4f, 1 })
    ShowRatio(hard, x);
Console.WriteLine("[範囲の外の設定]");
Console.WriteLine("境目-0.5");
ShowRatio(BloomThreshold.Create(-0.5f, 0.5f), 0.5f);
Console.WriteLine("Knee1.5");
ShowRatio(BloomThreshold.Create(0.6f, 1.5f), 0.2f);
Console.WriteLine("Knee-0.5");
ShowRatio(BloomThreshold.Create(0.6f, -0.5f), 0.3f);

Console.WriteLine("[取り出した色]");
Show("橙の看板", half, new Color(0.8f, 0.4f, 0.2f));
Show("緑の看板", half, new Color(0.3f, 0.9f, 0.6f));
Show("青の看板", half, new Color(0.1f, 0.2f, 0.75f));
Show("暗い壁", half, new Color(0.12f, 0.1f, 0.14f));
Show("黒", half, new Color(0, 0, 0));
Show("境目0の黒", BloomThreshold.Create(0, 0.5f), new Color(0, 0, 0));

static void ShowThreshold(string name, BloomThreshold t)
{
    Console.WriteLine(name);
    Print($" 境目{t.Value:F3} 幅{t.Width:F3}");
    Print($" 曲線の始まり{-t.Offset:F3}");
    Print($" 二乗に掛ける数{t.Scale:F4}");
}

static void ShowRatio(BloomThreshold threshold, float brightness)
{
    Color gray = new Color(brightness, brightness, brightness);
    Color result = threshold.Prefilter(gray);
    Print($"明るさ{brightness:F2} {result.R / brightness:F3}");
}

static void Show(string name, BloomThreshold threshold, Color color)
{
    Color result = threshold.Prefilter(color);
    Console.WriteLine(name);
    Print($" {result.R:F3} {result.G:F3} {result.B:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// シェーダーへ渡す四つの値。Offset は「knee − 境目」、Scale は二乗に掛ける数
record BloomThreshold(float Value, float Offset, float Width, float Scale)
{
    const float Smallest = 0.00001f; // 0 で割らないための小さな数

    // 色を選ぶときの目盛り（0〜1）から、画像と同じ Linear へ直す
    static float ToLinear(float value) => value <= 0.04045f
        ? value / 12.92f
        : MathF.Pow((value + 0.055f) / 1.055f, 2.4f);

    public static BloomThreshold Create(float threshold, float knee)
    {
        float value = ToLinear(MathF.Max(threshold, 0));
        float width = value * Math.Clamp(knee, 0, 1);
        return new BloomThreshold(value, width - value, 2 * width,
            0.25f / (width + Smallest));
    }

    public static float GetBrightness(Color color)
    {
        return MathF.Max(color.R, MathF.Max(color.G, color.B));
    }

    public Color Prefilter(Color color)
    {
        float brightness = GetBrightness(color);
        float soft = Math.Clamp(brightness + Offset, 0, Width);
        soft = soft * soft * Scale;
        float kept = MathF.Max(soft, brightness - Value);
        float ratio = kept / MathF.Max(brightness, Smallest);
        return new Color(color.R * ratio, color.G * ratio, color.B * ratio);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B);
