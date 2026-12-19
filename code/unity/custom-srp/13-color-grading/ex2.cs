Color x = new Color(1, 0, 0), y = new Color(0, 1, 0), z = new Color(0, 0, 1);
Color blue = new Color(0.2f, 0.4f, 0.8f);

Console.WriteLine("[RGBの組み替え]");
Show("そのまま", Grading.MixChannels(blue, x, y, z));
Show("赤へ緑の半分", Grading.MixChannels(blue, new Color(1, 0.5f, 0), y, z));
Show("赤と青を交換", Grading.MixChannels(blue, z, y, x));
Show("三つとも変える", Grading.MixChannels(blue,
    new Color(0.5f, 0.25f, 0.1f), new Color(-0.5f, 1, 0.2f),
    new Color(1, 0.5f, -0.75f)));
Show("引き算を使う", Grading.MixChannels(blue,
    new Color(-1, 0.25f, 0), new Color(0, -1, 0.25f), x));

// 暗部を赤、中間を緑、明部を青にして、使う割合を見分ける
Regions regions = new Regions(0, 0.3f, 0.55f, 1);
Console.WriteLine("[暗部・中間・明部]");
foreach (float value in new[] { 0.1f, 0.2f, 0.3f, 0.4f, 0.8f, 1, 2 })
    Show(FormattableString.Invariant($"輝度{value:F1}"),
        regions.Apply(new Color(value, value, value), x, y, z));
Regions narrow = new Regions(0.1f, 0.5f, 0.6f, 0.9f);
Show("範囲を変えた輝度0.2",
    narrow.Apply(new Color(0.2f, 0.2f, 0.2f), x, y, z));
Show("範囲を変えた輝度0.8",
    narrow.Apply(new Color(0.8f, 0.8f, 0.8f), x, y, z));
Show("緑の面", regions.Apply(new Color(0.1f, 0.9f, 0.2f), x, y, z));
Color cool = new Color(0.5f, 0.75f, 2), warm = new Color(1.5f, 1, 0.5f);
Show("赤い面を寒色へ", regions.Apply(new Color(0.6f, 0.1f, 0.2f),
    cool, new Color(1, 1, 1), warm));

Console.WriteLine("[計算の組]");
foreach (int resolution in new[] { 16, 17, 18, 19, 32, 64 })
{
    int groups = new ColorLut(resolution).GetGroupCount();
    Console.WriteLine($"{resolution}段 {groups}組");
}

Console.WriteLine("[表の中の色 16段]");
ColorLut lut = new ColorLut(16);
Color[,,] same = lut.Build(color => color);
Show("赤3 緑6 青15", same[3, 6, 15]);
Color[,,] swapped = lut.Build(color => Grading.MixChannels(color, z, y, x));
Show("交換した表", swapped[3, 6, 15]);

Console.WriteLine("[表を読む]");
Color[,,] squared = lut.Build(color =>
    new Color(color.R * color.R, color.G * color.G, color.B * color.B));
Show("段の上", lut.Read(squared, new Color(0.2f, 0.4f, 0.8f)));
Show("段の間", lut.Read(squared, new Color(0.5f, 0.1f, 0.9f)));
Show("範囲の外", lut.Read(squared, new Color(-0.5f, 1.2f, 3)));

static void Show(string name, Color color)
{
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $" {color.R:F3} {color.G:F3} {color.B:F3}"));
}

static class Grading
{
    // red、green、blue は、出力する成分ごとの配合
    public static Color MixChannels(Color color, Color red, Color green,
        Color blue)
    {
        return new Color(
            MathF.Max(Color.Dot(red, color), 0),
            MathF.Max(Color.Dot(green, color), 0),
            MathF.Max(Color.Dot(blue, color), 0));
    }
}

record Regions(float ShadowsStart, float ShadowsEnd, float HighlightsStart,
    float HighlightsEnd)
{
    // 目で感じる明るさ（輝度）
    static float Luminance(Color color) => color.R * 0.2126729f
        + color.G * 0.7151522f + color.B * 0.0721750f;

    // start で 0、end で 1。間を滑らかにつなぐ
    static float SmoothStep(float start, float end, float value)
    {
        float t = Math.Clamp((value - start) / (end - start), 0, 1);
        return t * t * (3 - 2 * t);
    }

    public Color Apply(Color color, Color shadows, Color midtones,
        Color highlights)
    {
        float luminance = Luminance(color);
        float dark = 1 - SmoothStep(ShadowsStart, ShadowsEnd, luminance);
        float bright = SmoothStep(HighlightsStart, HighlightsEnd, luminance);
        float middle = 1 - dark - bright;
        return color * (shadows * dark + midtones * middle
            + highlights * bright);
    }
}

// Resolution は、三方向それぞれの段の数
record ColorLut(int Resolution)
{
    // 一組は、各方向 4 個ずつ
    public int GetGroupCount()
    {
        return (Resolution + 3) / 4;
    }

    // grade は、入力の色から、調整した色を作る計算
    public Color[,,] Build(Func<Color, Color> grade)
    {
        Color[,,] cells = new Color[Resolution, Resolution, Resolution];
        float last = Resolution - 1;
        for (int r = 0; r < Resolution; r++)
            for (int g = 0; g < Resolution; g++)
                for (int b = 0; b < Resolution; b++)
                    cells[r, g, b] =
                        grade(new Color(r / last, g / last, b / last));
        return cells;
    }

    // 色の成分から、表の中の位置へ。整数なら、段のちょうど上
    float GetPosition(float value)
    {
        return Math.Clamp(value, 0, 1) * (Resolution - 1);
    }

    // 近くの八つのマスを、距離に応じて混ぜる
    public Color Read(Color[,,] cells, Color color)
    {
        float r = GetPosition(color.R), g = GetPosition(color.G);
        float b = GetPosition(color.B);
        int left = (int)r, bottom = (int)g, near = (int)b;
        Color sum = new Color(0, 0, 0);
        for (int i = 0; i < 8; i++)
        {
            int dr = i % 2, dg = i / 2 % 2, db = i / 4;
            float weight = (dr == 1 ? r - left : 1 - r + left)
                * (dg == 1 ? g - bottom : 1 - g + bottom)
                * (db == 1 ? b - near : 1 - b + near);
            if (weight > 0)
                sum += cells[left + dr, bottom + dg, near + db] * weight;
        }
        return sum;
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
    public static float Dot(Color a, Color b) =>
        a.R * b.R + a.G * b.G + a.B * b.B;
}
