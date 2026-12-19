Console.WriteLine("[明るさ]");
ShowLuminance("赤", new Color(1, 0, 0));
ShowLuminance("緑", new Color(0, 1, 0));
ShowLuminance("青", new Color(0, 0, 1));
ShowLuminance("灰色", new Color(0.5f, 0.5f, 0.5f));
ShowLuminance("範囲の外A", new Color(-0.5f, 2, -1));
ShowLuminance("範囲の外B", new Color(2, -0.5f, 3));

Fxaa fxaa = new Fxaa(0.0312f, 0.063f, 1);
Console.WriteLine("[まわり]");
Show("同じ", fxaa, [0.5f, 0.5f, 0.5f, 0.5f, 0.5f, 0.5f, 0.5f, 0.5f, 0.5f]);
Show("暗い差", fxaa, [0, 0, 0, 0, 0.03f, 0, 0, 0, 0]);
Show("明るい差", fxaa, [1, 1, 1, 0.94f, 1, 1, 1, 1, 1]);
Show("明るい隣", fxaa,
    [0.94f, 0.94f, 1, 0.94f, 0.94f, 1, 0.94f, 0.94f, 0.94f]);
Show("斜めだけ", fxaa, [1, 0, 1, 0, 0, 0, 1, 0, 1]);
Show("右が明るい", fxaa,
    [0.5f, 0.5f, 0.55f, 0.5f, 0.5f, 0.55f, 0.5f, 0.5f, 0.5f]);
Show("縦の線", fxaa, [0, 1, 0, 0, 1, 0, 0, 1, 0]);
Show("線の隣", fxaa, [1, 0, 0, 1, 0, 0, 1, 0, 0]);
Show("点", fxaa with { Subpixel = 0.5f }, [0, 0, 0, 0, 1, 0, 0, 0, 0]);
Show("明るい角", fxaa,
    [1, 0.6f, 1, 0.5f, 0.5f, 0.5f, 1, 0.5f, 1]);
Console.WriteLine("[しきい値0.0625]");
Show("同じ差", fxaa with { ContrastThreshold = 0.0625f },
    [0.5f, 0.5f, 0.5f, 0.5f, 0.5f, 0.5f,
        0.5f, 0.5625f, 0.5625f]);

static void ShowLuminance(string name, Color color) =>
    Print($"{name} {Fxaa.GetLuminance(color):F4}");

// 明るさは、左上から右へ、上の行から順に並べる
static void Show(string name, Fxaa fxaa, float[] l)
{
    Around around = new Around(l[0], l[1], l[2], l[3], l[4], l[5], l[6],
        l[7], l[8]);
    if (fxaa.ShouldSkip(around)) Console.WriteLine($"{name} 飛ばす");
    else Print($"{name} {fxaa.GetBlend(around):F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// N は上、S は下、W は左、E は右、M は真ん中
record Around(float NW, float N, float NE, float W, float M, float E,
    float SW, float S, float SE);

record Fxaa(float ContrastThreshold, float RelativeThreshold, float Subpixel)
{
    public static float GetLuminance(Color color)
    {
        return Math.Clamp(color.R, 0, 1) * 0.2126f
            + Math.Clamp(color.G, 0, 1) * 0.7152f
            + Math.Clamp(color.B, 0, 1) * 0.0722f;
    }

    static float GetContrast(Around l)
    {
        float[] five = [l.M, l.N, l.E, l.S, l.W];
        return five.Max() - five.Min();
    }

    public bool ShouldSkip(Around l)
    {
        float highest = new[] { l.M, l.N, l.E, l.S, l.W }.Max();
        float threshold =
            MathF.Max(ContrastThreshold, RelativeThreshold * highest);
        return GetContrast(l) < threshold;
    }

    public float GetBlend(Around l)
    {
        float average = (2 * (l.N + l.E + l.S + l.W)
            + l.NE + l.NW + l.SE + l.SW) / 12;
        float ratio = MathF.Abs(average - l.M) / GetContrast(l);
        float blend = Smooth(MathF.Min(ratio, 1));
        return blend * blend * Subpixel;
    }

    // smoothstep(0, 1, t) と同じ。t は 0〜1
    static float Smooth(float t) => t * t * (3 - 2 * t);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B);
