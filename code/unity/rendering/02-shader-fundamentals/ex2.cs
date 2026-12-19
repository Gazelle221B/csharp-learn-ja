// 下の行から順に、左から右へ並べる
Image image = new Image(4, 2, 0, 8, 4, 2, 6, 1, 3, 7);
Image[] levels = { image, image.Shrink(), image.Shrink().Shrink() };

foreach (bool repeat in new[] { true, false })
{
    Console.WriteLine(repeat ? "[Repeat]" : "[Clamp]");
    foreach (var (u, v) in new[]
        { (0.3f, 0.6f), (0.9f, 0.2f), (-0.1f, 0.3f), (2.55f, -1.4f) })
    {
        Print($"{u},{v}");
        float point = Sampler.Point(image, u, v, repeat);
        float bilinear = Sampler.Bilinear(image, u, v, repeat);
        Print($" P {point:F3} B {bilinear:F3}");
    }
}

Console.WriteLine("[段の番号]");
foreach (float pixels in new[] { 0.25f, 1, 2, 2.5f, 4, 50 })
{
    float level = Sampler.GetLevel(pixels, levels.Length);
    float value = Sampler.Trilinear(levels, 0.3f, 0.6f, level, true);
    Print($"{pixels}つ 段{level:F3} T {value:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Sampler
{
    // 画像の外の番号を、0 から size − 1 の番号に直す
    static int Wrap(int index, int size, bool repeat)
    {
        if (repeat) return (index % size + size) % size;
        return Math.Clamp(index, 0, size - 1);
    }

    public static float Point(Image image, float u, float v, bool repeat)
    {
        int x = (int)MathF.Floor(u * image.Width);
        int y = (int)MathF.Floor(v * image.Height);
        return image[
            Wrap(x, image.Width, repeat), Wrap(y, image.Height, repeat)];
    }

    public static float Bilinear(Image image, float u, float v, bool repeat)
    {
        float x = u * image.Width - 0.5f, y = v * image.Height - 0.5f;
        int x0 = (int)MathF.Floor(x), y0 = (int)MathF.Floor(y);
        float tx = x - x0, ty = y - y0;
        float Read(int column, int row) => image[
            Wrap(column, image.Width, repeat), Wrap(row, image.Height, repeat)];
        float lower = Lerp(Read(x0, y0), Read(x0 + 1, y0), tx);
        float upper = Lerp(Read(x0, y0 + 1), Read(x0 + 1, y0 + 1), tx);
        return Lerp(lower, upper, ty);
    }

    // 画面の 1 画素に、画像の画素が横に何個入るかで段を選ぶ
    public static float GetLevel(float pixels, int count)
    {
        return Math.Clamp(MathF.Log2(pixels), 0, count - 1);
    }

    public static float Trilinear(Image[] levels, float u, float v,
        float level, bool repeat)
    {
        int lower = (int)MathF.Floor(level);
        int upper = Math.Min(lower + 1, levels.Length - 1);
        return Lerp(Bilinear(levels[lower], u, v, repeat),
            Bilinear(levels[upper], u, v, repeat), level - lower);
    }

    static float Lerp(float a, float b, float t) => a + (b - a) * t;
}

// 白黒の画像。x は左から、y は下から数える
class Image
{
    readonly float[] pixels;
    public int Width { get; }
    public int Height { get; }

    public Image(int width, int height, params float[] pixels) =>
        (Width, Height, this.pixels) = (width, height, pixels);

    public float this[int x, int y] => pixels[y * Width + x];

    // 2×2 画素の平均で、半分の大きさの版を作る
    public Image Shrink()
    {
        int width = Math.Max(1, Width / 2), height = Math.Max(1, Height / 2);
        float[] result = new float[width * height];
        for (int y = 0; y < height; y++)
        {
            for (int x = 0; x < width; x++)
            {
                int x1 = Math.Min(x * 2 + 1, Width - 1);
                int y1 = Math.Min(y * 2 + 1, Height - 1);
                result[y * width + x] = (this[x * 2, y * 2] + this[x1, y * 2]
                    + this[x * 2, y1] + this[x1, y1]) / 4;
            }
        }
        return new Image(width, height, result);
    }
}
