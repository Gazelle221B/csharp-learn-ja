Console.WriteLine("[ぼかす段の大きさ]");
ShowSizes("256x128 上限4", new Size(256, 128), 4, 2);
ShowSizes("256x128 上限6", new Size(256, 128), 6, 2);
ShowSizes("256x128 下限8", new Size(256, 128), 6, 8);
ShowSizes("64x200 上限6", new Size(64, 200), 6, 2);
ShowSizes("1段だけ作れる", new Size(8, 9), 4, 2);
ShowSizes("段を作れない", new Size(7, 40), 4, 2);
ShowSizes("上限0", new Size(256, 128), 0, 2);
ShowSizes("下限0", new Size(16, 16), 6, 0);
ShowSizes("上限20", new Size(1 << 19, 1 << 19), 20, 1);

Console.WriteLine("[横にぼかして半分へ]");
float[] line = new float[16];
line[5] = 0.8f;
line[15] = 0.5f;
ShowImage(Bloom.BlurHorizontal(line));
Console.WriteLine("[9画素から4画素へ]");
float[] odd = new float[9];
odd[4] = 1;
ShowImage(Bloom.BlurHorizontal(odd));

Console.WriteLine("[小さい段から足し戻す]");
float[] large = [0.1f, 0, 0, 0.4f, 0, 0, 0, 0.2f];
float[] middle = [0.3f, 0, 0.1f, 0], small = [0, 0.8f];
Console.WriteLine("1段");
ShowImage(Bloom.Combine([large]));
Console.WriteLine("2段");
ShowImage(Bloom.Combine([large, middle]));
Console.WriteLine("3段");
ShowImage(Bloom.Combine([large, middle, small]));

Console.WriteLine("[元の画像へ足す]");
float[] source = [0.2f, 0, 0.6f, 0.1f], light = [0.1f, 0.5f];
foreach (float intensity in new[] { 0, 0.8f, 1.5f })
{
    Print($"強さ{intensity:F1}");
    ShowImage(Bloom.AddTo(source, light, intensity));
}

static void ShowSizes(string name, Size camera, int maxIterations, int limit)
{
    List<Size> sizes = Bloom.GetSizes(camera, maxIterations, limit);
    string last = sizes.Count == 0 ? ""
        : $" {sizes[0].Width}x{sizes[0].Height}"
            + $" {sizes[^1].Width}x{sizes[^1].Height}";
    Console.WriteLine($"{name}\n {sizes.Count}段{last}");
}

static void ShowImage(float[] image)
{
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

record Size(int Width, int Height);

// 画像は、横一列の明るさだけを float[] で表す
static class Bloom
{
    // 中央が一番大きい、9 点の重み。合計は 1
    static readonly float[] weights = [0.01621622f, 0.05405405f,
        0.12162162f, 0.19459459f, 0.22702703f, 0.19459459f, 0.12162162f,
        0.05405405f, 0.01621622f];

    // ぼかす段の大きさ。明るい所を取り出す、最初の半分の画像は含まない
    public static List<Size> GetSizes(Size camera, int maxIterations,
        int limit)
    {
        List<Size> sizes = new List<Size>();
        int count = Math.Clamp(maxIterations, 0, 16);
        int smallest = Math.Max(limit, 1);
        int width = camera.Width / 2, height = camera.Height / 2;
        for (int i = 0; i < count; i++)
        {
            width /= 2;
            height /= 2;
            if (width < smallest || height < smallest) break;
            sizes.Add(new Size(width, height));
        }
        return sizes;
    }

    // u は、画像の左端が 0、右端が 1。間は両隣を混ぜ、端の外は端を読む
    static float Read(float[] image, float u)
    {
        float x = Math.Clamp(u * image.Length - 0.5f, 0, image.Length - 1);
        int left = (int)x, right = Math.Min(left + 1, image.Length - 1);
        return image[left] + (image[right] - image[left]) * (x - left);
    }

    public static float[] BlurHorizontal(float[] image)
    {
        float[] result = new float[image.Length / 2];
        for (int i = 0; i < result.Length; i++)
        {
            float center = (i + 0.5f) / result.Length;
            for (int k = 0; k < 9; k++)
            {
                float offset = (k - 4) * 2f / image.Length;
                result[i] += Read(image, center + offset) * weights[k];
            }
        }
        return result;
    }

    // 小さい画像を、width 画素まで広げる
    static float[] Enlarge(float[] image, int width)
    {
        float[] result = new float[width];
        for (int i = 0; i < width; i++)
            result[i] = Read(image, (i + 0.5f) / width);
        return result;
    }

    // levels は、大きい段から順に並ぶ
    public static float[] Combine(List<float[]> levels)
    {
        float[] light = levels[^1];
        for (int i = levels.Count - 2; i >= 0; i--)
        {
            float[] combined = Enlarge(light, levels[i].Length);
            for (int x = 0; x < combined.Length; x++)
                combined[x] += levels[i][x];
            light = combined;
        }
        return light;
    }

    public static float[] AddTo(float[] source, float[] light,
        float intensity)
    {
        float[] result = Enlarge(light, source.Length);
        for (int x = 0; x < result.Length; x++)
            result[x] = source[x] + result[x] * intensity;
        return result;
    }
}
