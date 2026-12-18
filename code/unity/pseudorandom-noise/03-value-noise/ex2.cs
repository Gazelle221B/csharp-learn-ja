Show(0.25f, 0.5f);
Show(-0.4f, 1.3f);
Show(2.7f, -0.8f);

static void Show(float x, float z)
{
    CellNoise cell = GetNoise(x, z, SmallXXHash.Seed(0));
    Console.WriteLine(FormattableString.Invariant($"[X {x:F2}・Z {z:F2}]"));
    Console.WriteLine($"左の角 {Format(cell.a)} {Format(cell.b)}");
    Console.WriteLine($"右の角 {Format(cell.c)} {Format(cell.d)}");
    Console.WriteLine($"左辺 {Format(cell.left)}");
    Console.WriteLine($"右辺 {Format(cell.right)}");
    Console.WriteLine($"高さ {Format(cell.noise)}");
}

static CellNoise GetNoise(float x, float z, SmallXXHash hash)
{
    LatticeSpan spanX = GetLatticeSpan(x), spanZ = GetLatticeSpan(z);
    SmallXXHash h0 = hash.Eat(spanX.p0), h1 = hash.Eat(spanX.p1);
    CellNoise cell = new CellNoise();
    cell.a = h0.Eat(spanZ.p0).Floats01A;
    cell.b = h0.Eat(spanZ.p1).Floats01A;
    cell.c = h1.Eat(spanZ.p0).Floats01A;
    cell.d = h1.Eat(spanZ.p1).Floats01A;
    cell.left = Lerp(cell.a, cell.b, spanZ.t);
    cell.right = Lerp(cell.c, cell.d, spanZ.t);
    cell.noise = Lerp(cell.left, cell.right, spanX.t) * 2f - 1f;
    return cell;
}

static LatticeSpan GetLatticeSpan(float coordinate)
{
    float points = MathF.Floor(coordinate);
    float t = coordinate - points;
    return new LatticeSpan
    {
        p0 = (int)points, p1 = (int)points + 1,
        t = t * t * t * (t * (t * 6f - 15f) + 10f),
    };
}

static float Lerp(float from, float to, float t) => from + (to - from) * t;

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

struct LatticeSpan
{
    public int p0, p1;
    public float t;
}

// a と b は左の角、c と d は右の角。どちらも Z の小さい方が先
struct CellNoise
{
    public float a, b, c, d, left, right, noise;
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
