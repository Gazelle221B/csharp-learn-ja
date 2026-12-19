Console.WriteLine("[大きさ]");
ShowSizes(1280, 720, 12);
ShowSizes(1280, 720, 2);
ShowSizes(9, 40, 5);
ShowSizes(40, 3, 5);

float[] image = [0, 0, 4, 0, 0, 0, 0, 0];
foreach (int iterations in new[] { 1, 2, 5 })
    ShowImage($"回数{iterations}", Bloom.Apply(image, iterations, 1, true));
ShowImage("強さ0.5", Bloom.Apply(image, 2, 0.5f, false));
ShowImage("にじみだけ", Bloom.Apply(image, 2, 0.5f, true));
float[] bright = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
ShowImage("全部1 回数3", Bloom.Apply(bright, 3, 1, true));

static void ShowSizes(int width, int height, int iterations)
{
    Console.WriteLine($"{width}x{height} 回数{iterations}");
    List<Size> sizes = Bloom.GetSizes(width, height, iterations);
    Size last = sizes[^1];
    Console.WriteLine($"  {sizes.Count}段 {sizes[0]} {last}");
}

static void ShowImage(string title, float[] image)
{
    Console.WriteLine($"[{title}]");
    for (int i = 0; i < image.Length; i += 4)
    {
        float a = image[i], b = image[i + 1];
        float c = image[i + 2], d = image[i + 3];
        Print($"{a:F3} {b:F3} {c:F3} {d:F3}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Size(int Width, int Height)
{
    public override string ToString() => $"{Width}x{Height}";
}

static class Bloom
{
    // 縮めた段の大きさ。1 段目が一番大きい
    public static List<Size> GetSizes(int width, int height, int iterations)
    {
        List<Size> sizes = [new Size(width / 2, height / 2)];
        for (int i = 1; i < iterations; i++)
        {
            Size next = new Size(sizes[^1].Width / 2, sizes[^1].Height / 2);
            if (next.Width < 2 || next.Height < 2) break;
            sizes.Add(next);
        }
        return sizes;
    }

    // u は、絵の左端が 0、右端が 1。間の位置では両隣を混ぜる
    static float Sample(float[] image, float u)
    {
        float x = Math.Clamp(u * image.Length - 0.5f, 0, image.Length - 1);
        int left = (int)x, right = Math.Min(left + 1, image.Length - 1);
        return image[left] + (image[right] - image[left]) * (x - left);
    }

    // image を、width 画素の絵に描き直す
    static float[] Resize(float[] image, int width, float delta)
    {
        float[] result = new float[width];
        for (int i = 0; i < width; i++)
        {
            float u = (i + 0.5f) / width;
            float offset = delta / image.Length;
            result[i] = (Sample(image, u - offset)
                + Sample(image, u + offset)) * 0.5f;
        }
        return result;
    }

    // 広げ終えた、一番大きい段
    static float[] GetBloom(float[] source, int iterations)
    {
        List<float[]> levels = [];
        foreach (Size size in GetSizes(source.Length, source.Length,
            iterations))
        {
            float[] current = levels.Count == 0 ? source : levels[^1];
            levels.Add(Resize(current, size.Width, 1));
        }
        for (int i = levels.Count - 2; i >= 0; i--)
        {
            float[] up = Resize(levels[i + 1], levels[i].Length, 0.5f);
            for (int x = 0; x < up.Length; x++) levels[i][x] += up[x];
        }
        return levels[0];
    }

    public static float[] Apply(float[] source, int iterations,
        float intensity, bool debug)
    {
        float[] bloom = GetBloom(source, iterations);
        float[] result = Resize(bloom, source.Length, 0.5f);
        for (int x = 0; x < result.Length; x++)
            result[x] = result[x] * intensity + (debug ? 0 : source[x]);
        return result;
    }
}
