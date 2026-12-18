Show("値ノイズ", 0.3f, 0.6f, 1, false);
Show("パーリン", 0.3f, 0.6f, 1, true);
Show("パーリン", -0.3f, 0.45f, 4, true);
Show("パーリン", 1f, -2f, 1, true);

static void Show(string name, float x, float z, int frequency, bool isPerlin)
{
    Console.WriteLine($"[{name}・周波数 {frequency}]");
    Console.WriteLine(FormattableString.Invariant($"X {x:F2}・Z {z:F2}"));
    Sample s = GetNoise(x, z, frequency, isPerlin);
    Console.WriteLine($"高さ {Round(s.v)}");
    Console.WriteLine($"dx {Round(s.dx)}");
    Console.WriteLine($"dz {Round(s.dz)}");
}

static Sample GetNoise(float px, float pz, int frequency, bool isPerlin)
{
    LatticeSpan x = GetLatticeSpan(px * frequency);
    LatticeSpan z = GetLatticeSpan(pz * frequency);
    SmallXXHash h0 = SmallXXHash.Seed(0).Eat(x.p0);
    SmallXXHash h1 = SmallXXHash.Seed(0).Eat(x.p0 + 1);
    // a と b は左の列、c と d は右の列の角
    Sample a = Evaluate(h0.Eat(z.p0), x.g0, z.g0, isPerlin);
    Sample b = Evaluate(h0.Eat(z.p0 + 1), x.g0, z.g0 - 1f, isPerlin);
    Sample c = Evaluate(h1.Eat(z.p0), x.g0 - 1f, z.g0, isPerlin);
    Sample d = Evaluate(h1.Eat(z.p0 + 1), x.g0 - 1f, z.g0 - 1f, isPerlin);
    float left = Lerp(a.v, b.v, z.t), right = Lerp(c.v, d.v, z.t);

    // X だけを動かす。Z の重みは一定の数として使う
    float move = Lerp(Lerp(a.dx, b.dx, z.t), Lerp(c.dx, d.dx, z.t), x.t);
    float change = (right - left) * x.dt;
    Console.WriteLine($"寄与の動く分 {Round(move)}");
    Console.WriteLine($"重みの替わる分 {Round(change)}");

    // Z だけを動かす。先に左右の列の傾きを求める
    float leftSlope = Lerp(a.dz, b.dz, z.t) + (b.v - a.v) * z.dt;
    float rightSlope = Lerp(c.dz, d.dz, z.t) + (d.v - c.v) * z.dt;
    Console.WriteLine($"左の列の傾き {Round(leftSlope)}");
    Console.WriteLine($"右の列の傾き {Round(rightSlope)}");

    return new Sample
    {
        v = Lerp(left, right, x.t),
        dx = (move + change) * frequency,
        dz = Lerp(leftSlope, rightSlope, x.t) * frequency
    };
}

static LatticeSpan GetLatticeSpan(float coordinate)
{
    float points = MathF.Floor(coordinate);
    float g = coordinate - points;
    return new LatticeSpan
    {
        p0 = (int)points,
        g0 = g,
        t = g * g * g * (g * (g * 6f - 15f) + 10f),
        dt = g * g * (g * (g * 30f - 60f) + 30f)
    };
}

// 角の寄与。値ノイズでは一定で、パーリンでは矢印の成分が傾きになる
static Sample Evaluate(SmallXXHash hash, float x, float z, bool isPerlin)
{
    float vx = hash.Floats01A * 2f - 1f;
    if (!isPerlin) return new Sample { v = vx };
    float vz = 0.5f - MathF.Abs(vx);
    vx -= MathF.Floor(vx + 0.5f);
    vx *= 2f / 0.53528f;
    vz *= 2f / 0.53528f;
    return new Sample { v = vx * x + vz * z, dx = vx, dz = vz };
}

static float Lerp(float a, float b, float t) => a + (b - a) * t;

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 値と、X・Z を動かしたときの傾き
struct Sample
{
    public float v, dx, dz;
}

// 左端の番号と、そこからの差、補間の重み t とその傾き dt
struct LatticeSpan
{
    public int p0;
    public float g0, t, dt;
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
