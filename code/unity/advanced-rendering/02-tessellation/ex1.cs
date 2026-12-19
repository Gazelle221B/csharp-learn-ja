foreach (Partitioning mode in Enum.GetValues<Partitioning>())
{
    Console.WriteLine($"[{mode}]");
    foreach (float factor in GetFactors(mode))
    {
        int segments = Tessellator.GetSegments(mode, factor);
        int triangles = Tessellator.CountTriangles(segments);
        Print($"{factor:F1} {segments} {triangles}");
    }
}

static float[] GetFactors(Partitioning mode) => mode == Partitioning.Integer
    ? [1, 2, 2.5f, 3, 3.1f, 4, 64, 100]
    : [1, 1.2f, 2, 2.5f, 3, 3.1f, 4, 62.5f, 64, 100];

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum Partitioning { Integer, FractionalOdd, FractionalEven }

static class Tessellator
{
    // 辺がいくつに分かれるか
    public static int GetSegments(Partitioning mode, float factor)
    {
        int n = (int)MathF.Ceiling(factor);
        if (mode == Partitioning.FractionalOdd && n % 2 == 0) n++;
        if (mode == Partitioning.FractionalEven && n % 2 == 1) n++;
        return Math.Min(n, mode == Partitioning.FractionalOdd ? 63 : 64);
    }

    // 1 つの三角形が、いくつの三角形に分かれるか
    public static int CountTriangles(int n)
    {
        int count = 0;
        while (n >= 2)
        {
            count += 3 * n + 3 * (n - 2);
            n -= 2;
        }
        return count + n;
    }
}
