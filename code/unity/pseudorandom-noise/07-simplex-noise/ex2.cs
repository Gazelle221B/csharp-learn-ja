Show(0.25f, 0.5f);
Show(0.9f, 0.1f);
Show(-0.7f, -0.6f);
Show(1.4f, 0.5f);
Show(0.05f, 0.02f);

static void Show(float x, float z)
{
    Console.WriteLine(FormattableString.Invariant($"[X {x:F2}・Z {z:F2}]"));
    Console.WriteLine($"高さ {Format(GetNoise(x, z, SmallXXHash.Seed(0)))}");
}

static float GetNoise(float x, float z, SmallXXHash hash)
{
    x *= 1f / MathF.Sqrt(3f);
    z *= 1f / MathF.Sqrt(3f);
    float skew = (x + z) * ((MathF.Sqrt(3f) - 1f) / 2f);
    float sx = x + skew, sz = z + skew;
    int x0 = (int)MathF.Floor(sx), z0 = (int)MathF.Floor(sz);
    Console.WriteLine($"斜め {Format(sx)} {Format(sz)}");

    // 左下と右上の角は、どちらの三角形でも使う
    float sum = Kernel(x0, z0, x, z, hash) + Kernel(x0 + 1, z0 + 1, x, z, hash);
    if (sx - x0 > sz - z0) sum += Kernel(x0 + 1, z0, x, z, hash);
    else sum += Kernel(x0, z0 + 1, x, z, hash);
    return sum;
}

// 正方形の目盛りの角 (lx, lz) から届く分を返す
static float Kernel(int lx, int lz, float x, float z, SmallXXHash hash)
{
    float unskew = (lx + lz) * ((3f - MathF.Sqrt(3f)) / 6f);
    float dx = x - (lx - unskew), dz = z - (lz - unskew);
    float f = 0.5f - dx * dx - dz * dz;
    float weight = 8f * MathF.Max(0f, f * f * f);
    float value = hash.Eat(lx).Eat(lz).Floats01A * 2f - 1f;
    Console.WriteLine(FormattableString.Invariant($"角 ({lx}, {lz})"));
    Console.WriteLine($" {Format(weight)} × {Format(value)}");
    return weight * value;
}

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
