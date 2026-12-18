Show(0.05f, 0.5f, 1, false);
Show(0.02f, 0.96f, 4, false);
Show(0.02f, 0.96f, 4, true);

static void Show(float x, float z, int frequency, bool tiling)
{
    string name = tiling ? "・タイル" : "";
    Console.WriteLine(FormattableString.Invariant(
        $"[X {x:F2}・Z {z:F2}{name}]"));
    foreach (bool chebyshev in new[] { false, true })
    {
        (float f1, float f2) = GetMinima(
            x * frequency, z * frequency, frequency, tiling, chebyshev);
        Console.WriteLine(chebyshev ? "チェビシェフ" : "直線距離");
        Console.WriteLine($"F1 {Format(f1)} F2 {Format(f2)}");
        Console.WriteLine($"F2−F1 {Format(f2 - f1)}");
    }
}

static (float f1, float f2) GetMinima(
    float x, float z, int frequency, bool tiling, bool chebyshev)
{
    int x0 = (int)MathF.Floor(x), z0 = (int)MathF.Floor(z);
    float f1 = 2f, f2 = 2f;
    for (int u = -1; u <= 1; u++)
    {
        for (int v = -1; v <= 1; v++)
        {
            int cellX = x0 + u, cellZ = z0 + v;
            // マスの左下の隅から、調べる位置までを引いておく
            float offsetX = cellX - x, offsetZ = cellZ - z;
            if (tiling)
            {
                cellX = ValidateSingleStep(cellX, frequency);
                cellZ = ValidateSingleStep(cellZ, frequency);
            }
            SmallXXHash hash = SmallXXHash.Seed(0).Eat(cellX).Eat(cellZ);
            (f1, f2) = UpdateVoronoiMinima(f1, f2, GetDistance(
                hash.Floats01A + offsetX, hash.Floats01B + offsetZ, chebyshev));
            (f1, f2) = UpdateVoronoiMinima(f1, f2, GetDistance(
                hash.Floats01C + offsetX, hash.Floats01D + offsetZ, chebyshev));
        }
    }
    if (chebyshev) return (f1, f2);
    // 直線距離は二乗のまま比べたので、最後に平方根を取る
    return (MathF.Sqrt(MathF.Min(f1, 1f)), MathF.Sqrt(MathF.Min(f2, 1f)));
}

// 隣へ一歩はみ出した番号を、反対の端へ戻す
static int ValidateSingleStep(int point, int frequency)
{
    if (point == -1) return frequency - 1;
    if (point == frequency) return 0;
    return point;
}

static float GetDistance(float x, float z, bool chebyshev)
{
    if (chebyshev) return MathF.Max(MathF.Abs(x), MathF.Abs(z));
    return x * x + z * z;
}

static (float f1, float f2) UpdateVoronoiMinima(
    float f1, float f2, float distance)
{
    if (distance < f1) return (distance, f1);
    if (distance < f2) return (f1, distance);
    return (f1, f2);
}

// 0 に負の符号が付いても、同じ 0 として表示する
static string Format(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F4}");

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

    // 下から順に四つのバイトを、0〜1 にした数
    public float Floats01A => ((uint)this & 255u) / 255f;
    public float Floats01B => ((uint)this >> 8 & 255u) / 255f;
    public float Floats01C => ((uint)this >> 16 & 255u) / 255f;
    public float Floats01D => ((uint)this >> 24) / 255f;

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
