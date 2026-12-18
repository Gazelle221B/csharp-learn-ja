SmallXXHash hash = SmallXXHash.Seed(0);
foreach (float x in new[] { 0.25f, -0.4f, 2.5f, 1f })
{
    int p0 = (int)MathF.Floor(x);
    float position = x - p0; // マスの左端からの位置
    float a = hash.Eat(p0).Floats01A * 2f - 1f;
    float b = hash.Eat(p0 + 1).Floats01A * 2f - 1f;
    float t = GetWeight(position);
    float dt = GetWeightSlope(position);
    Console.WriteLine(FormattableString.Invariant($"[X = {x:F2}]"));
    Console.WriteLine($"角の値 {Round(a)} {Round(b)}");
    Console.WriteLine($"重み {Round(t)}");
    Console.WriteLine($"重みの傾き {Round(dt)}");
    Console.WriteLine($"高さ {Round(a + (b - a) * t)}");
    Console.WriteLine($"高さの傾き {Round(GetSlope(a, b, dt))}");
}

static float GetWeight(float x) => x * x * x * (x * (x * 6f - 15f) + 10f);

// 重みの傾き
static float GetWeightSlope(float x)
{
    // TODO: 五次の補間曲線を微分した式を書く
    return 0f;
}

// 角の値 a と b をつないだ高さの傾き
static float GetSlope(float a, float b, float dt)
{
    // TODO: 重みに対する傾きへ、重みの傾きを掛ける
    return 0f;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

// Pseudorandom Noise 第1回のハッシュを、一点分だけ計算する型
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
