SmallXXHash hash = SmallXXHash.Seed(0);
foreach (float x in new[] { 0.25f, 2.7f, -0.4f, 4f })
{
    int p0 = (int)MathF.Floor(x);
    float g0 = x - p0; // 左の角から点までの差
    float left = Evaluate(hash.Eat(p0), g0);
    float right = Evaluate(hash.Eat(p0 + 1), g0 - 1f);
    float noise = left + (right - left) * Fade(g0);
    Console.WriteLine(FormattableString.Invariant($"[X = {x:F2}]"));
    Console.WriteLine($"左の角から {Format(left)}");
    Console.WriteLine($"右の角から {Format(right)}");
    Console.WriteLine($"高さ {Format(noise)}");
}

// 角のハッシュで決まる矢印と、角から点までの差 x から高さを作る
static float Evaluate(SmallXXHash hash, float x)
{
    float length = 1f + hash.Floats01A;
    return ((uint)hash & 256u) == 0u ? length * x : -length * x;
}

static float Fade(float t) => t * t * t * (t * (t * 6f - 15f) + 10f);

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
