Domain same = GetDomain(1f, 1f, 0f, 0f, 0f);
Domain turned = GetDomain(2f, 0.5f, 30f, 0.3f, -1.1f);

Show("そのまま", 0.25f, -0.2f, same, 0.5f, false);
Show("回して伸ばす", 0.1f, 0.4f, turned, 0.5f, false);
Show("谷を折り返す", 0.1f, 0.4f, turned, 0.5f, true);
Show("折り返さない山", 0.4f, -0.45f, turned, -0.3f, true);

static void Show(string name, float x, float z, Domain domain,
    float displacement, bool isSmooth)
{
    Console.WriteLine($"[{name}]");
    float px = x * domain.xToX + z * domain.zToX + domain.moveX;
    float pz = x * domain.xToZ + z * domain.zToZ + domain.moveZ;
    Sample s = GetNoise(px, pz, 4, SmallXXHash.Seed(0));
    Print("模様", s);
    if (isSmooth)
    {
        s = GetSmoothTurbulence(s);
        Print("丸めた模様", s);
    }
    s = ToFloor(s, domain, displacement);
    Print("床", s);
    Console.WriteLine($"法線 {Format(GetNormal(s))}");
    Console.WriteLine($"接線 {Format(GetTangent(s))}");
}

static Sample GetNoise(float x, float z, int frequency, SmallXXHash hash)
{
    float scale = frequency / MathF.Sqrt(3f);
    Sample s = GetSimplex(x * scale, z * scale, hash);
    s.dx *= scale;
    s.dz *= scale;
    return s;
}

// 0 より低い所を上へ折り返し、谷底を丸くする
static Sample GetSmoothTurbulence(Sample s)
{
    if (s.v < 0f)
    {
        s.v = -s.v;
        s.dx = -s.dx;
        s.dz = -s.dz;
    }
    float slope = 6f * s.v * (1f - s.v);
    s.dx *= slope;
    s.dz *= slope;
    s.v = s.v * s.v * (3f - 2f * s.v);
    return s;
}

// 模様の傾きを、床の X と Z の傾きへ直す
static Sample ToFloor(Sample s, Domain domain, float displacement)
{
    return new Sample
    {
        v = s.v * displacement,
        dx = (domain.xToX * s.dx + domain.xToZ * s.dz) * displacement,
        dz = (domain.zToX * s.dx + domain.zToZ * s.dz) * displacement
    };
}

static float3 GetNormal(Sample floor)
{
    return normalize(new float3(-floor.dx, 1f, -floor.dz));
}

static float3 GetTangent(Sample floor)
{
    return normalize(new float3(1f, floor.dx, 0f));
}

// 拡大してから Y 軸の周りに回し、最後に移動する
static Domain GetDomain(float scaleX, float scaleZ, float degrees,
    float moveX, float moveZ)
{
    float angle = degrees * (MathF.PI / 180f);
    float sine = MathF.Sin(angle), cosine = MathF.Cos(angle);
    return new Domain
    {
        xToX = scaleX * cosine, xToZ = -scaleX * sine,
        zToX = scaleZ * sine, zToZ = scaleZ * cosine,
        moveX = moveX, moveZ = moveZ
    };
}

// 二次元のシンプレックスノイズ。三つの角の値と傾きを足す
static Sample GetSimplex(float x, float z, SmallXXHash hash)
{
    float skew = (x + z) * ((MathF.Sqrt(3f) - 1f) / 2f);
    float sx = x + skew, sz = z + skew;
    int x0 = (int)MathF.Floor(sx), z0 = (int)MathF.Floor(sz);
    Sample a = GetKernel(x0, z0, x, z, hash);
    Sample b = GetKernel(x0 + 1, z0 + 1, x, z, hash);
    Sample c = sx - x0 > sz - z0 ? GetKernel(x0 + 1, z0, x, z, hash)
        : GetKernel(x0, z0 + 1, x, z, hash);
    return new Sample
    {
        v = a.v + b.v + c.v,
        dx = a.dx + b.dx + c.dx,
        dz = a.dz + b.dz + c.dz
    };
}

static Sample GetKernel(int lx, int lz, float x, float z, SmallXXHash hash)
{
    float unskew = (lx + lz) * ((3f - MathF.Sqrt(3f)) / 6f);
    x += unskew - lx;
    z += unskew - lz;
    float f = MathF.Max(0f, 0.5f - x * x - z * z);

    // 角の矢印 (vx, vz) は、長さ 1 にそろえてから倍率を掛ける
    hash = hash.Eat(lx).Eat(lz);
    float vx = hash.Floats01A * 2f - 1f;
    float vz = 0.5f - MathF.Abs(vx);
    vx -= MathF.Floor(vx + 0.5f);
    float size = 5.832f / MathF.Sqrt(2f) / MathF.Sqrt(vx * vx + vz * vz);
    vx *= size;
    vz *= size;
    float g = vx * x + vz * z;
    return new Sample
    {
        v = 8f * f * f * f * g,
        dx = 8f * f * f * (f * vx - 6f * x * g),
        dz = 8f * f * f * (f * vz - 6f * z * g)
    };
}

static void Print(string name, Sample s)
{
    Console.WriteLine($"{name}の高さ {Round(s.v)}");
    Console.WriteLine($" 傾き {Round(s.dx)} {Round(s.dz)}");
}

static float3 normalize(float3 v)
{
    float length = MathF.Sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    return new float3(v.x / length, v.y / length, v.z / length);
}

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// 高さと、X・Z を動かしたときの傾き
struct Sample
{
    public float v, dx, dz;
}

// xToZ は、床の X を 1 進めたとき、模様の Z が動く量
struct Domain
{
    public float xToX, xToZ, zToX, zToZ, moveX, moveZ;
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
