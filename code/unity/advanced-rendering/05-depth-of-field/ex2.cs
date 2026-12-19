Console.WriteLine("[選ぶ]");
foreach (float[] cocs in new float[][]
    {
        [0.5f, 3, -2, 1], [1, -4, 2, 0], [-1, 2, 1, -2],
        [-4, 1, 2, 0], [1, -2, 4, 0], [1, 2, 0, -4]
    })
    Print($"{DepthOfField.PickCoC(cocs):F1}");

Console.WriteLine("[重み]");
foreach (float radius in new[] { 0, 2.5f, 3, 4, 5, 6 })
    Print($"距離{radius:F1} {DepthOfField.Weigh(3, radius):F2}");

Show("ピントの横に奥", 0, 4, 4);
Show("ピントの横に手前", 0, -4, -4);
Show("少し手前", 0, -2, 0);
Show("奥の中", 4, 4, 4);
Show("少し奥", 0.5f, 4, 4);
Show("手前と奥", 3, 4, -2.5f);
Show("手前の物の縁", -2, 0, 0);

// 真ん中の CoC、内側の輪の CoC、外側の輪の CoC
static void Show(string title, float coc, float inner, float outer)
{
    const float near = 2.1333333f, far = 4;
    Point[] points =
    {
        new Point(0.2f, coc, 0),
        new Point(0.9f, inner, near), new Point(0.9f, inner, near),
        new Point(0.4f, outer, far), new Point(0.4f, outer, far),
        new Point(0.4f, outer, far), new Point(0.4f, outer, far)
    };
    Blur blur = DepthOfField.Gather(coc, points);
    float result = DepthOfField.Combine(0.1f, coc, blur);
    Console.WriteLine($"[{title}]");
    Print($"色{blur.Color:F3} 割合{blur.Near:F3}");
    Print($"結果{result:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

record Point(float Color, float CoC, float Radius); // 読んだ点
record Blur(float Color, float Near); // ぼかした色と、手前のぼけの割合

static class DepthOfField
{
    // 四つの画素から、絶対値が一番大きい CoC を選ぶ
    public static float PickCoC(float[] cocs)
    {
        float min = cocs.Min(), max = cocs.Max();
        return max >= -min ? max : min;
    }

    public static float Weigh(float coc, float radius)
    {
        return Math.Clamp((coc - radius + 2) / 2, 0, 1);
    }

    // 重みの合計が 0 なら 0
    static float Average(float sum, float weight)
    {
        return weight == 0 ? 0 : sum / weight;
    }

    public static Blur Gather(float coc, Point[] points)
    {
        float farColor = 0, farWeight = 0, nearColor = 0, nearWeight = 0;
        foreach (Point point in points)
        {
            float reach = MathF.Max(0, MathF.Min(point.CoC, coc));
            float far = Weigh(reach, point.Radius);
            farColor += point.Color * far;
            farWeight += far;
            float near = Weigh(-point.CoC, point.Radius);
            nearColor += point.Color * near;
            nearWeight += near;
        }
        float a = Average(farColor, farWeight);
        float b = Average(nearColor, nearWeight);
        float t = MathF.Min(1, nearWeight * MathF.PI / points.Length);
        return new Blur(a + (b - a) * t, t);
    }

    public static float Combine(float source, float coc, Blur blur)
    {
        float x = SmoothStep(0.1f, 1, MathF.Abs(coc)), y = blur.Near;
        float t = x + y - x * y;
        return source + (blur.Color - source) * t;
    }

    static float SmoothStep(float a, float b, float x)
    {
        float t = Math.Clamp((x - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
    }
}
