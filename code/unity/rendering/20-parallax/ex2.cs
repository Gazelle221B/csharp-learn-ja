Show("平ら 0.54", u => 0.54f, 10);
Show("平ら 1", u => 1, 10);
Show("平ら 0", u => 0, 10);
Show("縁", u => u < 0.173f ? 0.8f : 0.25f, 10);
Show("坂", u => 0.3f + (0.2f - u) * 5, 10);
Show("ちょうど", u => 0.5f, 8);
Show("わずかな差", u => u >= 0.2f ? 0.9999981f : 0.8750019f, 8);

Console.WriteLine("[回数]");
foreach (int steps in new[] { 0, 1, 4, 64, 100 })
{
    float offset = Parallax.FindOffset(u => 0.55f, 0.2f, -0.5f, steps,
        Method.Interpolate);
    float rough = Parallax.FindOffset(u => 0.55f, 0.2f, -0.5f, steps,
        Method.Raymarch);
    Print($"{steps} {rough:F5} {offset:F5}");
}

static void Show(string title, Func<float, float> getHeight, int steps)
{
    Console.WriteLine($"[{title}]");
    foreach (Method method in Enum.GetValues<Method>())
    {
        float offset =
            Parallax.FindOffset(getHeight, 0.2f, 1, steps, method);
        // 0 を足して、負の 0 を 0 にそろえる
        Print($"{method} {offset + 0:F5}");
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum Method { Raymarch, Interpolate, Search }

static class Parallax
{
    const float Strength = 0.1f;
    const float Tiny = 0.00001f; // 割る数を、これより小さくしない

    public static float FindOffset(Func<float, float> getHeight, float uv,
        float viewDir, int steps, Method method)
    {
        float offset = 0, rayHeight = 1; // 光線は、高さ 1 から始まる
        float height = getHeight(uv); // 光線がいる場所の、画像の高さ
        float previousOffset = offset;
        float previousRayHeight = rayHeight, previousHeight = height;
        steps = Math.Clamp(steps, 1, 64);
        float stepSize = 1f / steps;
        float delta = viewDir * (stepSize * Strength);

        for (int n = 1; n < steps && rayHeight > height; n++)
        {
            previousOffset = offset;
            previousRayHeight = rayHeight;
            previousHeight = height;
            offset -= delta;
            rayHeight -= stepSize;
            height = getHeight(uv + offset);
        }

        if (method == Method.Interpolate)
        {
            float above = previousRayHeight - previousHeight;
            float below = height - rayHeight;
            float t = MathF.Min(above / MathF.Max(above + below, Tiny), 1);
            return previousOffset - delta * t;
        }

        if (method == Method.Search)
        {
            for (int k = 0; k < 3; k++)
            {
                delta *= 0.5f;
                stepSize *= 0.5f;
                bool isBelow = rayHeight < height;
                offset += isBelow ? delta : -delta;
                rayHeight += isBelow ? stepSize : -stepSize;
                height = getHeight(uv + offset);
            }
        }
        return offset;
    }
}
