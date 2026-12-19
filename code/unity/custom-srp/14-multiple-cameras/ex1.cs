const BlendMode One = BlendMode.One, Zero = BlendMode.Zero;
const BlendMode Keep = BlendMode.OneMinusSrcAlpha;

Console.WriteLine("[画面の中の長方形]");
ShowRect("左半分", new Rect(0, 0, 0.5f, 1), 800, 450);
ShowRect("右半分", new Rect(0.5f, 0, 0.5f, 1), 800, 450);
ShowRect("課題1の右", new Rect(0.5f, 0, 0.5f, 1), 1200, 600);
ShowRect("小窓", new Rect(0.75f, 0.5f, 0.125f, 0.25f), 800, 400);

Console.WriteLine("[にじみとα]");
Color light = new Color(0.1f, 0.4f, 0.2f, 1);
ShowColor("透ける物", Compositor.AddBloom(
    new Color(0.3f, 0.1f, 0.2f, 0.5f), light, 0.5f));
ShowColor("何もない背景", Compositor.AddBloom(
    new Color(0, 0, 0, 0), light, 0.5f));

Console.WriteLine("[重ねた色]");
Color red = new Color(0.5f, 0, 0, 0.5f), blue = new Color(0, 0, 1, 1);
ShowColor("赤を青へ透かす", Compositor.Blend(red, blue, One, Keep));
ShowColor("入れ替える", Compositor.Blend(red, blue, One, Zero));
ShowColor("下だけを残す", Compositor.Blend(red, blue, Zero, One));
ShowColor("上を半分足す", Compositor.Blend(red, blue, Keep, One));
ShowColor("課題2", Compositor.Blend(new Color(0, 0.25f, 0, 0.25f),
    new Color(1, 0, 0, 1), One, Keep));
ShowColor("何も描かない所", Compositor.Blend(new Color(0, 0, 0, 0),
    blue, One, Keep));
ShowColor("αが1の所", Compositor.Blend(new Color(0.2f, 0.4f, 0.6f, 1),
    blue, One, Keep));
ShowColor("にじみだけの所", Compositor.Blend(
    new Color(0.05f, 0.2f, 0.1f, 0), blue, One, Keep));
ShowColor("下のαも半分", Compositor.Blend(red,
    new Color(0.2f, 0.4f, 0.6f, 0.5f), One, Keep));

// 画素は [縦, 横] の順。下の画像は青、上の画像は赤が右上ほど強い
Color[,] screen = new Color[4, 5];
for (int y = 0; y < 4; y++)
    for (int x = 0; x < 5; x++)
        screen[y, x] = new Color(0, 0, 0.8f, 1);
Color[,] window = new Color[2, 3];
for (int y = 0; y < 2; y++)
    for (int x = 0; x < 3; x++)
        window[y, x] = new Color(0.1f + 0.1f * x + 0.3f * y, 0, 0, 0.5f);
Compositor.Place(screen, window, new Rect(2, 1, 3, 2), One, Keep);
ShowScreen("小窓を置いた画面の赤", screen, color => color.R);
ShowScreen("小窓を置いた画面の青", screen, color => color.B);
Compositor.Place(screen, window, new Rect(2, 1, 3, 2), Keep, Zero);
ShowScreen("混ぜ方を変えた小窓の赤", screen, color => color.R);

static void ShowRect(string name, Rect viewport, int width, int height)
{
    Rect rect = Compositor.GetPixelRect(viewport, width, height);
    Console.WriteLine(name);
    Print($" {rect.X:F0} {rect.Y:F0} {rect.Width:F0} {rect.Height:F0}");
}

static void ShowColor(string name, Color c)
{
    Console.WriteLine(name);
    Print($" {c.R:F2} {c.G:F2} {c.B:F2} α{c.A:F2}");
}

static void ShowScreen(string name, Color[,] screen, Func<Color, float> read)
{
    Console.WriteLine($"[{name}]");
    for (int y = 3; y >= 0; y--)
    {
        IEnumerable<string> row = Enumerable.Range(0, 5).Select(x =>
            FormattableString.Invariant($"{read(screen[y, x]):F2}"));
        Console.WriteLine(string.Join(" ", row));
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum BlendMode { Zero, One, OneMinusSrcAlpha }

static class Compositor
{
    // viewport は、画面全体を 0〜1 とした長方形
    public static Rect GetPixelRect(Rect viewport, int width, int height)
    {
        return new Rect(viewport.X * width, viewport.Y * height,
            viewport.Width * width, viewport.Height * height);
    }

    // light は、ぼかした画像の色
    public static Color AddBloom(Color source, Color light, float intensity)
    {
        return new Color(source.R + light.R * intensity,
            source.G + light.G * intensity,
            source.B + light.B * intensity, source.A);
    }

    public static float GetFactor(BlendMode mode, float alpha)
    {
        if (mode == BlendMode.Zero) return 0;
        return mode == BlendMode.One ? 1 : 1 - alpha;
    }

    // upper は新しい画像の色、lower は出力先にすでにある色
    public static Color Blend(Color upper, Color lower, BlendMode source,
        BlendMode destination)
    {
        float a = GetFactor(source, upper.A);
        float b = GetFactor(destination, upper.A);
        return new Color(upper.R * a + lower.R * b,
            upper.G * a + lower.G * b, upper.B * a + lower.B * b,
            upper.A * a + lower.A * b);
    }

    // image を、screen の rect の位置へ置く。rect の左下は (X, Y)
    public static void Place(Color[,] screen, Color[,] image, Rect rect,
        BlendMode source, BlendMode destination)
    {
        int left = (int)rect.X, bottom = (int)rect.Y;
        for (int y = 0; y < rect.Height; y++)
            for (int x = 0; x < rect.Width; x++)
            {
                Color lower = screen[bottom + y, left + x];
                screen[bottom + y, left + x] =
                    Blend(image[y, x], lower, source, destination);
            }
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Rect(float X, float Y, float Width, float Height);
record struct Color(float R, float G, float B, float A);
