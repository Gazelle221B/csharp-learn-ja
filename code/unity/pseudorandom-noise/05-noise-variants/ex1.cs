Show("本文の図と同じ", 0.125f, new Settings(2, 3, 2, 0.5f));
Show("3 倍ずつ細かく", 0.3f, new Settings(1, 4, 3, 0.4f));
Show("最初の層だけ", 0.3f, new Settings(1, 2, 2, 0f));

static void Show(string title, float x, Settings settings)
{
    Console.WriteLine($"[{title}]");
    Console.WriteLine($"結果 {Format(GetFractalNoise(x, settings))}");
}

static float GetFractalNoise(float x, Settings settings)
{
    SmallXXHash hash = SmallXXHash.Seed(0);
    int frequency = settings.Frequency;
    float amplitude = 1f, amplitudeSum = 0f, sum = 0f;
    for (int octave = 0; octave < settings.Octaves; octave++)
    {
        float noise = GetNoise(x, hash + octave, frequency);
        Console.WriteLine(FormattableString.Invariant(
            $"周波数 {frequency}・振幅 {amplitude:F3}"));
        Console.WriteLine($"  高さ {Format(noise)}");
        sum += amplitude * noise;
        amplitudeSum += amplitude;
        frequency *= settings.Lacunarity;
        amplitude *= settings.Persistence;
    }
    return sum / amplitudeSum;
}

// 第3回の値ノイズを、X だけで読む
static float GetNoise(float x, SmallXXHash hash, int frequency)
{
    x *= frequency;
    int p0 = (int)MathF.Floor(x);
    float t = x - p0;
    t = t * t * t * (t * (t * 6f - 15f) + 10f);
    float left = hash.Eat(p0).Floats01A, right = hash.Eat(p0 + 1).Floats01A;
    return (left + (right - left) * t) * 2f - 1f;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

record Settings(int Frequency, int Octaves, int Lacunarity, float Persistence);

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

    // 層の番号を、混ぜている途中の数に足す
    public static SmallXXHash operator +(SmallXXHash hash, int octave) =>
        new SmallXXHash(unchecked(hash.accumulator + (uint)octave));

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
