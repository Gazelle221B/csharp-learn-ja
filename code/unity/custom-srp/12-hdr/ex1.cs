Console.WriteLine("[HDRを使うか]");
ShowHdr("両方オン", CameraType.Game, true, true);
ShowHdr("カメラがオフ", CameraType.Game, true, false);
ShowHdr("全体がオフ", CameraType.Game, false, true);
ShowHdr("両方オフ", CameraType.Game, false, false);
ShowHdr("反射を撮るカメラ", CameraType.Reflection, false, false);

Console.WriteLine("[保存される色]");
Color strong = new Color(0.5f, 1, 4), below = new Color(8, -0.25f, 0.75f);
ShowColor("LDR 0.5と1と4", HdrImage.Store(strong, false));
ShowColor("HDR 0.5と1と4", HdrImage.Store(strong, true));
ShowColor("LDR 8と負と0.75", HdrImage.Store(below, false));
ShowColor("HDR 8と負と0.75", HdrImage.Store(below, true));
ShowColor("LDR 負と4と負", HdrImage.Store(new Color(-1, 4, -0.5f), false));

Color black = new Color(0, 0, 0), gray = new Color(1, 1, 1);
Color white = new Color(10, 10, 10);
Console.WriteLine("[五点の平均]");
ShowAverage("一点だけ10", black, black, black, black, white);
ShowAverage("中央だけ10", white, black, black, black, black);
ShowAverage("全部10", white, white, white, white, white);
ShowAverage("1の中に10", gray, gray, white, gray, gray);
ShowAverage("緑の点", black, new Color(0, 10, 0), black, black, black);
ShowAverage("青の点", black, black, new Color(0, 0, 10), black, black);
ShowAverage("色の違う点", new Color(2, 0.5f, 0.25f), black,
    new Color(0.5f, 6, 1), gray, new Color(0, 1, 9));

Console.WriteLine("[同じ点をLDRで保存]");
ShowAverage("一点だけ10", black, black, black, black,
    HdrImage.Store(white, false));

static void ShowHdr(string name, CameraType type, bool pipeline, bool camera)
{
    bool useHdr = HdrImage.UseHdr(type, pipeline, camera);
    Console.WriteLine($"{name} {(useHdr ? "HDR" : "LDR")}");
}

static void ShowAverage(string name, params Color[] points) =>
    ShowColor(name, HdrImage.AverageFireflies(points));

static void ShowColor(string name, Color color)
{
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $" {color.R:F3} {color.G:F3} {color.B:F3}"));
}

enum CameraType { Game, Reflection }

static class HdrImage
{
    // pipeline と camera は、それぞれの Allow HDR の設定
    public static bool UseHdr(CameraType type, bool pipeline, bool camera)
    {
        return type == CameraType.Reflection || (pipeline && camera);
    }

    public static Color Store(Color color, bool useHdr)
    {
        if (useHdr) return color;
        return new Color(Math.Clamp(color.R, 0, 1),
            Math.Clamp(color.G, 0, 1), Math.Clamp(color.B, 0, 1));
    }

    // 目で感じる明るさ（輝度）。Core RP Library の Luminance と同じ重み
    static float Luminance(Color color) => color.R * 0.2126729f
        + color.G * 0.7151522f + color.B * 0.0721750f;

    // points は、中央と斜めの四点。境目の処理は済んでいる
    public static Color AverageFireflies(Color[] points)
    {
        Color sum = new Color(0, 0, 0);
        float weightSum = 0;
        foreach (Color point in points)
        {
            float weight = 1 / (Luminance(point) + 1);
            sum += point * weight;
            weightSum += weight;
        }
        return sum * (1 / weightSum);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);
}
