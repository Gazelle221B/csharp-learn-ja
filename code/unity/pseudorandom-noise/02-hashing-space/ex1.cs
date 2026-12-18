float3 one = new float3(1f, 1f, 1f);
float3 zero = new float3(0f, 0f, 0f);
Show("そのまま", new float3(-0.2f, 0.5f, 1.9f), one, zero);
Show("8 倍", new float3(0.4f, -0.05f, -0.3f),
    new float3(8f, 8f, 8f), zero);
Show("拡大して移動", new float3(0.4f, 0.3f, -0.6f),
    new float3(4f, 2f, 3f), new float3(1f, -2f, 0.5f));

static void Show(string title, float3 point, float3 scale, float3 translation)
{
    float3 domain = ToDomain(point, scale, translation);
    (int x, int y, int z) = GetCell(domain);
    Console.WriteLine($"[{title}]");
    Console.WriteLine(FormattableString.Invariant(
        $"座標 {domain.x:F2} {domain.y:F2} {domain.z:F2}"));
    Console.WriteLine(FormattableString.Invariant($"マス {x} {y} {z}"));
    uint hash = SmallXXHash.Seed(0).Eat(x).Eat(y).Eat(z);
    Console.WriteLine($"ハッシュ {hash:X8}");
}

// 世界の点を、模様を読む座標に移す
static float3 ToDomain(float3 point, float3 scale, float3 translation)
{
    return new float3(
        point.x * scale.x + translation.x,
        point.y * scale.y + translation.y,
        point.z * scale.z + translation.z);
}

static (int x, int y, int z) GetCell(float3 domain)
{
    return ((int)MathF.Floor(domain.x),
        (int)MathF.Floor(domain.y),
        (int)MathF.Floor(domain.z));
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
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
