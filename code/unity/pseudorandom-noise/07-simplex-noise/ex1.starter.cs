foreach (float x in new[] { 0.25f, 2.6f, -0.35f, 3f })
{
    int x0 = (int)MathF.Floor(x);
    Console.WriteLine(FormattableString.Invariant($"[X = {x:F2}]"));
    float sum = 0f;
    for (int lx = x0; lx <= x0 + 1; lx++)
    {
        float value = SmallXXHash.Seed(0).Eat(lx).Floats01A * 2f - 1f;
        float weight = GetWeight(x - lx);
        Console.WriteLine(FormattableString.Invariant($"角 {lx}"));
        Console.WriteLine($"重み {Format(weight)}");
        // TODO: この角からの寄与を足す

    }
    Console.WriteLine($"高さ {Format(sum)}");
}

// d は、角から点までの差
static float GetWeight(float d)
{
    // TODO: 角で 1、一マス離れると 0 になる重みを返す
    return 1f;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

// 第1回のハッシュを、一点分だけ計算する型
readonly struct SmallXXHash
{
    readonly uint accumulator;

    SmallXXHash(uint accumulator) => this.accumulator = accumulator;

    public static SmallXXHash Seed(int seed) =>
        new SmallXXHash(unchecked((uint)seed + 0x165667B1u));

    public SmallXXHash Eat(int data)
    {
        uint mixed = unchecked(accumulator + (uint)data * 0xC2B2AE3Du);
        mixed = (mixed << 17) | (mixed >> 15);
        return new SmallXXHash(unchecked(mixed * 0x27D4EB2Fu));
    }

    // 下から 1 番目のバイトを 0〜1 にした数
    public float Floats01A => ((uint)this & 255u) / 255f;

    public static implicit operator uint(SmallXXHash hash)
    {
        uint value = hash.accumulator;
        value ^= value >> 15;
        value = unchecked(value * 0x85EBCA77u);
        value ^= value >> 13;
        value = unchecked(value * 0xC2B2AE3Du);
        return value ^ (value >> 16);
    }
}
