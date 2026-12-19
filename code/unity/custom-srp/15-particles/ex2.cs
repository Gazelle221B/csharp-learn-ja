Console.WriteLine("[カメラの近く]");
foreach (float distance in new[] { 0.5f, 1, 1.5f, 1.8f, 2, 3 })
    Print($"距離{distance:F1} {Particle.Fade(distance, 1, 1):F3}");
Print($"課題1 {Particle.Fade(2, 1, 2):F3}");
Print($"幅0 {Particle.Fade(1.0004f, 1, 0):F3}");
Print($"幅0.0005 {Particle.Fade(1.0004f, 1, 0.0005f):F3}");

Console.WriteLine("[壁までの距離]");
DepthCamera flat = new DepthCamera(1, 11, true, false);
DepthCamera deep = flat with { IsOrthographic = false };
ShowDepth("平行 0.4", flat, 0.4f);
ShowDepth("平行 逆向き0.6", flat with { IsReversed = true }, 0.6f);
ShowDepth("透視 0.88", deep, 0.88f);
ShowDepth("透視 逆向き0.12", deep with { IsReversed = true }, 0.12f);
ShowDepth("透視 手前の端", deep, 0);
ShowDepth("透視 奥の端", deep, 1);
ShowDepth("透視 Near0.5", deep with { Near = 0.5f }, 0.9f);

Console.WriteLine("[壁とのすき間]");
ShowSoft("すき間0.25", 5, 4.75f, 0, 1);
ShowSoft("課題2", 6, 5.75f, 0, 0.5f);
ShowSoft("始まり0.1", 5, 4.75f, 0.1f, 0.5f);
ShowSoft("壁と同じ距離", 5, 5, 0, 1);
ShowSoft("壁の奥", 5, 5.5f, 0, 1);
ShowSoft("離れた粒", 5, 2, 0, 1);
Print($"両方で薄める {Particle.GetAlpha(0.8f, 1.5f, 1.75f):F3}");
Print($"両方 壁まで2 {Particle.GetAlpha(0.8f, 1.25f, 2):F3}");

Console.WriteLine("[背景を読む場所]");
Vector2 center = new Vector2(0.5f, 0.5f), point = new Vector2(0.25f, 0.75f);
ShowUV("本文の例", center, new Vector2(0.4f, 0), 0.1f, 0.5f);
ShowUV("課題3", center, new Vector2(0.2f, -0.4f), 0.1f, 0.5f);
ShowUV("別の場所", point, new Vector2(-0.6f, 0.3f), 0.2f, 0.8f);
ShowUV("α0の縁", point, new Vector2(-0.6f, 0.3f), 0.2f, 0);

Console.WriteLine("[背景と粒の色]");
Color orange = new Color(1, 0.5f, 0.2f), wall = new Color(0.2f, 0.4f, 0.8f);
ShowMix("α0.5 Blend0.1", orange, wall, 0.5f, 0.1f);
ShowMix("α0.5 Blend0.8", orange, wall, 0.5f, 0.8f);
ShowMix("α1 Blend0", orange, wall, 1, 0);

static void ShowDepth(string name, DepthCamera camera, float rawDepth) =>
    Print($"{name} {camera.GetEyeDepth(rawDepth):F3}");

static void ShowSoft(string name, float wall, float particle, float start,
    float range) =>
    Print($"{name} {Particle.SoftFade(wall, particle, start, range):F3}");

static void ShowUV(string name, Vector2 uv, Vector2 direction,
    float strength, float alpha)
{
    Vector2 read = Particle.Distort(uv, direction, strength, alpha);
    Print($"{name} {read.X:F3} {read.Y:F3}");
}

static void ShowMix(string name, Color particle, Color background,
    float alpha, float blend)
{
    Color c = Particle.MixBackground(particle, background, alpha, blend);
    Console.WriteLine(name);
    Print($" {c.R:F3} {c.G:F3} {c.B:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// IsReversed は、手前ほど深度が大きい機器で true
record DepthCamera(float Near, float Far, bool IsOrthographic,
    bool IsReversed)
{
    // rawDepth は、画像から読んだ深度（0〜1）
    public float GetEyeDepth(float rawDepth)
    {
        float depth = IsReversed ? 1 - rawDepth : rawDepth;
        if (IsOrthographic) return Near + (Far - Near) * depth;
        return Near * Far / (Far - depth * (Far - Near));
    }
}

static class Particle
{
    const float SmallestRange = 0.001f; // 0 で割らないための、幅の下限

    // start で 0、start から range だけ進むと 1
    public static float Fade(float distance, float start, float range)
    {
        float width = MathF.Max(range, SmallestRange);
        return Math.Clamp((distance - start) / width, 0, 1);
    }

    // wall と particle は、カメラから前向きに測った距離
    public static float SoftFade(float wall, float particle, float start,
        float range)
    {
        return Fade(wall - particle, start, range);
    }

    // 始まり 1・幅 1 のニアフェードと、始まり 0・幅 1 のソフトパーティクル
    public static float GetAlpha(float alpha, float particle, float wall)
    {
        return alpha * Fade(particle, 1, 1) * SoftFade(wall, particle, 0, 1);
    }

    // direction は、画像から復元した向き
    public static Vector2 Distort(Vector2 uv, Vector2 direction,
        float strength, float alpha)
    {
        float scale = strength * alpha;
        return new Vector2(uv.X + direction.X * scale,
            uv.Y + direction.Y * scale);
    }

    public static Color MixBackground(Color particle, Color background,
        float alpha, float blend)
    {
        float amount = Math.Clamp(alpha - blend, 0, 1);
        return particle * amount + background * (1 - amount);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
record struct Color(float R, float G, float B)
{
    public static Color operator +(Color a, Color b) =>
        new Color(a.R + b.R, a.G + b.G, a.B + b.B);
    public static Color operator *(Color a, float scale) =>
        new Color(a.R * scale, a.G * scale, a.B * scale);
}
