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
        // TODO: 符号を残したまま、一番大きいぼけを選ぶ
        return cocs[0];
    }

    public static float Weigh(float coc, float radius)
    {
        // TODO: 届く長さと距離の差から、0〜1 の重みを決める
        return 1;
    }

    // 重みの合計が 0 なら 0
    static float Average(float sum, float weight)
    {
        // TODO: 0 で割らないように平均する
        return sum;
    }

    public static Blur Gather(float coc, Point[] points)
    {
        float farColor = 0, farWeight = 0, nearColor = 0, nearWeight = 0;
        foreach (Point point in points)
        {
            // TODO: 奥のぼけと手前のぼけに分けて、色と重みを足す
            farColor += point.Color;
            farWeight++;
        }
        float a = Average(farColor, farWeight);
        float b = Average(nearColor, nearWeight);
        // TODO: 手前のぼけの割合を求め、奥の色と手前の色を混ぜる
        return new Blur(a, 0);
    }

    public static float Combine(float source, float coc, Blur blur)
    {
        // TODO: 二つの割合を合わせて、元の絵とぼかした絵を混ぜる
        return source;
    }

    static float SmoothStep(float a, float b, float x)
    {
        float t = Math.Clamp((x - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
    }
}
