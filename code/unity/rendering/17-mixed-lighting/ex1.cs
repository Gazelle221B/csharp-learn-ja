Point pole = new Point(0.2f, 1, 0.4f);
Point ball = new Point(1, 0.3f, 1);
Point both = new Point(0.2f, 0.3f, 0.4f);
Point darkBall = new Point(0.2f, 0.1f, 0.4f); // 球の影の方が暗い所

Console.WriteLine("[マスク]");
foreach (bool baked in new[] { true, false })
{
    foreach (bool lightmap in new[] { true, false })
    {
        float mask = Shadows.GetShadowMask(baked, lightmap, 0.4f, 0.6f);
        Print($"焼{Mark(baked)} LM{Mark(lightmap)} {mask:F1}");
    }
}

foreach (Mode mode in Enum.GetValues<Mode>())
{
    Console.WriteLine($"[{mode}]");
    foreach (float fade in new[] { 0, 0.2f, 0.5f, 1 })
    {
        float a = Shadows.GetShadow(mode, pole, fade);
        float b = Shadows.GetShadow(mode, ball, fade);
        float c = Shadows.GetShadow(mode, both, fade);
        float d = Shadows.GetShadow(mode, darkBall, fade);
        Print($"端{fade:F1} {a:F2} {b:F2} {c:F2} {d:F2}");
    }
}

static string Mark(bool value) => value ? "○" : "×";

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum Mode { BakedIndirect, Shadowmask, DistanceShadowmask }

// 床の 1 点に落ちる、柱の影、球の影、焼いた影マスクの値
record Point(float Pole, float Ball, float Mask);

static class Shadows
{
    public static float GetShadowMask(bool baked, bool lightmap,
        float texture, float probe)
    {
        if (baked && lightmap) return texture;
        if (!lightmap) return probe;
        return 1;
    }

    // 影の画像から読む値
    static float GetRealtime(Mode mode, Point point)
    {
        if (mode == Mode.Shadowmask) return point.Ball;
        return MathF.Min(point.Pole, point.Ball);
    }

    static float Mix(Mode mode, float realtime, float mask, float fade)
    {
        if (mode == Mode.Shadowmask)
            return MathF.Min(Lerp(realtime, 1, fade), mask);
        return Lerp(realtime, mask, fade);
    }

    // ライトマップを持つ床の、影の値
    public static float GetShadow(Mode mode, Point point, float fade)
    {
        bool baked = mode != Mode.BakedIndirect;
        float mask = GetShadowMask(baked, true, point.Mask, 1);
        return Mix(mode, GetRealtime(mode, point), mask, fade);
    }

    // t が 0 なら a、1 なら b
    static float Lerp(float a, float b, float t) => a + (b - a) * t;
}
