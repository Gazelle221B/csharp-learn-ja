Settings single = new Settings
{
    seed = 0, frequency = 4, octaves = 1, lacunarity = 2, persistence = 0.5f
};
Settings layered = new Settings
{
    seed = 0, frequency = 4, octaves = 3, lacunarity = 2, persistence = 0.5f
};
Settings other = new Settings
{
    seed = 5, frequency = 2, octaves = 2, lacunarity = 3, persistence = 0.4f
};
Domain same = new Domain { scale = new float3(1f, 1f, 1f) };
Domain stretched = new Domain
{
    scale = new float3(2f, 3f, 0.5f),
    translation = new float3(0.3f, -0.1f, -1.2f)
};

Show("一層", new float3(-0.3f, 0f, 0.1f), single, same, 0.5f);
Show("山を裏返す", new float3(-0.3f, 0f, 0.1f), single, same, -0.5f);
Show("三層", new float3(-0.3f, 0f, 0.1f), layered, same, 0.5f);
Show("模様を伸ばす", new float3(0.4f, 0.2f, -0.2f), other, stretched, 0.8f);

static void Show(string name, float3 vertex, Settings settings,
    Domain domain, float displacement)
{
    Console.WriteLine($"[{name}]");
    float3 p = ToDomain(vertex, domain);
    Console.WriteLine("読む場所");
    Console.WriteLine($" {Format(p)}");
    float noise = GetFractalNoise(p, settings);
    Console.WriteLine($"ノイズ {Round(noise)}");
    vertex.y = noise * displacement;
    float extent = 0.5f + MathF.Abs(displacement);
    Console.WriteLine($"頂点 {Format(vertex)}");
    Console.WriteLine($"境界の半幅 {Round(extent)}");
}

// 模様を読む場所を求める。この演習では回転を省く
static float3 ToDomain(float3 p, Domain domain)
{
    return new float3(
        p.x * domain.scale.x + domain.translation.x,
        p.y * domain.scale.y + domain.translation.y,
        p.z * domain.scale.z + domain.translation.z);
}

static float GetFractalNoise(float3 p, Settings settings)
{
    int frequency = settings.frequency;
    float amplitude = 1f, amplitudeSum = 0f, sum = 0f;
    for (int octave = 0; octave < settings.octaves; octave++)
    {
        int seed = settings.seed + octave;
        float height = GetPerlin(p.x, p.z, frequency, seed);
        Console.WriteLine($"周波数 {frequency}・重み {Round(amplitude)}");
        Console.WriteLine($" 高さ {Round(height)}");
        sum += height * amplitude;
        amplitudeSum += amplitude;
        frequency *= settings.lacunarity;
        amplitude *= settings.persistence;
    }
    return sum / amplitudeSum;
}

// Pseudorandom Noise 第4回の、二次元のパーリンノイズ
static float GetPerlin(float x, float z, int frequency, int seed)
{
    x *= frequency;
    z *= frequency;
    int x0 = (int)MathF.Floor(x), z0 = (int)MathF.Floor(z);
    float gx = x - x0, gz = z - z0;
    SmallXXHash h0 = SmallXXHash.Seed(seed).Eat(x0);
    SmallXXHash h1 = SmallXXHash.Seed(seed).Eat(x0 + 1);
    float left = Lerp(Evaluate(h0.Eat(z0), gx, gz),
        Evaluate(h0.Eat(z0 + 1), gx, gz - 1f), Fade(gz));
    float right = Lerp(Evaluate(h1.Eat(z0), gx - 1f, gz),
        Evaluate(h1.Eat(z0 + 1), gx - 1f, gz - 1f), Fade(gz));
    return Lerp(left, right, Fade(gx));
}

static float Evaluate(SmallXXHash hash, float x, float z)
{
    float vx = hash.Floats01A * 2f - 1f;
    float vz = 0.5f - MathF.Abs(vx);
    vx -= MathF.Floor(vx + 0.5f);
    return (vx * x + vz * z) * (2f / 0.53528f);
}

static float Lerp(float a, float b, float t) => a + (b - a) * t;

static float Fade(float t) => t * t * t * (t * (t * 6f - 15f) + 10f);

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

struct Settings
{
    public int seed, frequency, octaves, lacunarity;
    public float persistence;
}

struct Domain
{
    public float3 scale, translation;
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
