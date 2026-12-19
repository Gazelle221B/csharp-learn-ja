foreach (var (x, y) in new[]
    { (0.5f, 0.5f), (1.5f, 0.5f), (0.5f, 1.5f), (5.5f, 6.5f), (103.5f, 9.5f) })
    Print($"{x},{y} {Dither.GetThreshold(x, y):F5}");

foreach (float alpha in new[] { 0, 0.03f, 0.25f, 0.28125f, 0.5f, 0.8f, 1 })
{
    Print($"[α {alpha}]");
    for (int y = 0; y < 4; y++)
    {
        string line = "";
        for (int x = 0; x < 4; x++)
            line += Dither.StopsLight(alpha, x + 0.5f, y + 0.5f) ? "#" : ".";
        Console.WriteLine(line);
    }
    Console.WriteLine($"{Dither.CountStopped(alpha)}個");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Dither
{
    static readonly int[] bayer4x4 =
    {
        0, 8, 2, 10,
        12, 4, 14, 6,
        3, 11, 1, 9,
        15, 7, 13, 5
    };

    // x と y は、画素の真ん中の位置。0 以上で、0.5 が付く
    public static float GetThreshold(float x, float y)
    {
        // TODO: 4 画素ごとに繰り返す表を引き、0〜1 の値に直す
        return 0.5f;
    }

    public static bool StopsLight(float alpha, float x, float y)
    {
        // TODO: clip で捨てられない画素だけが、光を止める
        return false;
    }

    // 4 × 4 画素のうち、光を止める数
    public static int CountStopped(float alpha)
    {
        int count = 0;
        // TODO: 16 画素を全部調べる

        return count;
    }
}
