Show(0.25f, 0.5f);
Show(-1.3f, 0.8f);

static void Show(float x, float z)
{
    int x0 = (int)MathF.Floor(x), z0 = (int)MathF.Floor(z);
    Console.WriteLine(FormattableString.Invariant($"[X {x:F2}・Z {z:F2}]"));
    float[] corners = new float[4];
    for (int i = 0; i < 4; i++)
    {
        // 左手前・左奥・右手前・右奥の順に調べる
        int cornerX = x0 + i / 2, cornerZ = z0 + i % 2;
        SmallXXHash hash = SmallXXHash.Seed(0).Eat(cornerX).Eat(cornerZ);
        float2 g = GetGradient(hash);
        corners[i] = Evaluate(g, x - cornerX, z - cornerZ);
        Console.WriteLine(FormattableString.Invariant(
            $"角 ({cornerX}, {cornerZ})"));
        Console.WriteLine($"矢印 {Format(g.x)} {Format(g.y)}");
        Console.WriteLine($"寄与 {Format(corners[i])}");
    }
    float left = Lerp(corners[0], corners[1], Fade(z - z0));
    float right = Lerp(corners[2], corners[3], Fade(z - z0));
    Console.WriteLine($"高さ {Format(Lerp(left, right, Fade(x - x0)))}");
}

// 矢印の先を、ひし形の辺の上に置く。y には Z の成分を入れる
static float2 GetGradient(SmallXXHash hash)
{
    float gx = hash.Floats01A * 2f - 1f;
    float gz = 0.5f - MathF.Abs(gx);
    gx -= MathF.Floor(gx + 0.5f);
    return new float2(gx, gz);
}

// x と z は、角から点までの差
static float Evaluate(float2 g, float x, float z)
{
    return (g.x * x + g.y * z) * (2f / 0.53528f);
}

static float Fade(float t) => t * t * t * (t * (t * 6f - 15f) + 10f);

static float Lerp(float from, float to, float t) => from + (to - from) * t;

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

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

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
}
