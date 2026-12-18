foreach (float x in new[] { 0.25f, -0.35f }) Show("高さ", x, false);
foreach (float x in new[] { 0.25f, -0.35f, 3f }) Show("矢印", x, true);

static void Show(string name, float x, bool useArrow)
{
    Console.WriteLine(FormattableString.Invariant($"[角に{name}・X {x:F2}]"));
    int x0 = (int)MathF.Floor(x);
    Sample a = GetCorner(x0, x, useArrow);
    Sample b = GetCorner(x0 + 1, x, useArrow);
    Print("二つの合計", a.v + b.v, a.dx + b.dx);
}

static Sample GetCorner(int corner, float point, bool useArrow)
{
    float x = point - corner;
    SmallXXHash hash = SmallXXHash.Seed(0).Eat(corner);
    Sample g = useArrow ? GetArrow(hash, x) : GetValue(hash);
    Sample s = GetKernel(x, g);
    Print(FormattableString.Invariant($"角 {corner} の値"), s.v, s.dx);
    return s;
}

// x は角からの差、g は角の寄与。重みを掛けた値と傾きを返す
static Sample GetKernel(float x, Sample g)
{
    float f = 1f - x * x;
    float weight = f * f * f;
    float weightSlope = -6f * x * f * f;
    return new Sample
    {
        v = weight * g.v,
        dx = weightSlope * g.v + weight * g.dx
    };
}

// 角に高さを置く。X が変わっても同じ数なので、傾きは 0
static Sample GetValue(SmallXXHash hash) =>
    new Sample { v = hash.Floats01A * 2f - 1f, dx = 0f };

// 角に矢印を置く。寄与は x に比例し、その比が傾きになる
static Sample GetArrow(SmallXXHash hash, float x)
{
    float length = (1f + hash.Floats01A) * (32f / 27f);
    if (((uint)hash & 256u) != 0u) length = -length;
    return new Sample { v = length * x, dx = length };
}

static void Print(string name, float v, float dx)
{
    Console.WriteLine($"{name} {Round(v)}");
    Console.WriteLine($" 傾き {Round(dx)}");
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

// 値と、X を動かしたときの傾き
struct Sample
{
    public float v, dx;
}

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
