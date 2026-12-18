Show(4);
Show(5);

static float GetEdge(int index, int resolution)
{
    // TODO: 床の幅を 1 に保ち、真ん中が 0 になるように直す
    return index;
}

static void Show(int resolution)
{
    Console.WriteLine($"[解像度 {resolution}]");
    for (int x = 0; x < resolution; x++)
        Console.WriteLine($"{x} 枚目 {Format(GetEdge(x, resolution))}"
            + $" 〜 {Format(GetEdge(x + 1, resolution))}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F2}");
