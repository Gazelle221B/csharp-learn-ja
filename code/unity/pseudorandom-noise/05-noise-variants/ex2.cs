Show(4, 0.9f);
Show(4, 1.9f);
Show(4, 2.9f);
Show(4, -0.6f);
Show(4, -1.6f);
Show(4, -1f);
Show(3, 1.9f);

static void Show(int frequency, float x)
{
    LatticeSpan span = GetLatticeSpan(x, frequency);
    float noise = GetNoise(span, SmallXXHash.Seed(0));
    Console.WriteLine(FormattableString.Invariant(
        $"[周波数 {frequency}・X {x:F2}]"));
    Console.WriteLine(FormattableString.Invariant(
        $"角 {span.p0} と {span.p1}"));
    Console.WriteLine($"左角からの差 {Format(span.g0)}");
    Console.WriteLine($"高さ {Format(noise)}");
    Console.WriteLine($"折り返し {Format(GetTurbulence(noise))}");
}

static LatticeSpan GetLatticeSpan(float coordinate, int frequency)
{
    coordinate *= frequency;
    float points = MathF.Floor(coordinate);
    LatticeSpan span = new LatticeSpan();
    span.g0 = coordinate - points;
    span.p0 = (int)points % frequency;
    if (span.p0 < 0) span.p0 += frequency;
    span.p1 = span.p0 + 1;
    if (span.p1 == frequency) span.p1 = 0;
    return span;
}

// 谷を上へ折り返す
static float GetTurbulence(float noise)
{
    return MathF.Abs(noise);
}

// 第4回のパーリンノイズを、X だけで読む
static float GetNoise(LatticeSpan span, SmallXXHash hash)
{
    float left = Evaluate(hash.Eat(span.p0), span.g0);
    float right = Evaluate(hash.Eat(span.p1), span.g0 - 1f);
    float t = span.g0;
    t = t * t * t * (t * (t * 6f - 15f) + 10f);
    return left + (right - left) * t;
}

static float Evaluate(SmallXXHash hash, float x) =>
    (1f + hash.Floats01A) * (((uint)hash & 256u) == 0u ? x : -x);

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

// 両端の角の番号と、左の角から点までの差
struct LatticeSpan
{
    public int p0, p1;
    public float g0;
}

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
