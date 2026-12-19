Console.WriteLine("[clip]");
foreach (float fade in new[] { 0.5f, -0.5f, 0.1f, -0.1f, 0 })
    Print($"割合{fade:F1} {(Lod.Keep(fade, 0.25f) ? "残る" : "捨てる")}");

float[] heights = { 90, 70, 69, 60, 55.625f, 51, 50, 30, 15, 14 };
Console.WriteLine("[Cross Fade]");
foreach (float height in heights) ShowCount(height, true);
Console.WriteLine("[None]");
foreach (float height in new[] { 60, 50, 15, 14 }) ShowCount(height, false);

ShowPattern(60);
ShowPattern(55.625f);
ShowPattern(53.75f);

static void ShowCount(float height, bool crossFade)
{
    int red = 0, blue = 0;
    for (int i = 0; i < 16; i++)
    {
        if (Lod.Draws(0, height, crossFade, i % 4, i / 4)) red++;
        if (Lod.Draws(1, height, crossFade, i % 4, i / 4)) blue++;
    }
    Print($"{height}% 赤{red} 青{blue}");
}

static void ShowPattern(float height)
{
    Print($"[{height}% の模様]");
    for (int y = 0; y < 4; y++)
    {
        string line = "";
        for (int x = 0; x < 4; x++)
        {
            bool red = Lod.Draws(0, height, true, x, y);
            bool blue = Lod.Draws(1, height, true, x, y);
            line += red && blue ? "2" : red ? "0" : blue ? "1" : ".";
        }
        Console.WriteLine(line);
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Lod
{
    const float Lod0Height = 50, Lod1Height = 15; // ここまで描く高さ（%）
    const float FadeStart = 70; // ここから 50% までの間で混ぜる

    static readonly int[,] table =
    {
        { 0, 8, 2, 10 }, { 12, 4, 14, 6 }, { 3, 11, 1, 9 }, { 15, 7, 13, 5 }
    };

    static float GetThreshold(int x, int y) => (table[y, x] + 0.5f) / 16;

    // unity_LODFade.x に入る割合。LOD 1 は負の数になる
    static float GetFade(int lod, float height)
    {
        float fade = (height - Lod0Height) / (FadeStart - Lod0Height);
        return lod == 0 ? fade : -fade;
    }

    // clip で捨てられずに残るか
    public static bool Keep(float fade, float threshold)
    {
        return fade - (fade >= 0 ? threshold : -threshold) >= 0;
    }

    public static bool Draws(int lod, float height, bool crossFade,
        int x, int y)
    {
        if (crossFade && height > Lod0Height)
            return Keep(GetFade(lod, height), GetThreshold(x, y));
        if (lod == 0) return height > Lod0Height;
        return height <= Lod0Height && height >= Lod1Height;
    }
}
