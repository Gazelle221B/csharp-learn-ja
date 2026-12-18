Show(0, -1, 2);
Show(0, 2, -1);
Show(1, 3, -4);

static void Show(int seed, int u, int v)
{
    Console.WriteLine(FormattableString.Invariant(
        $"[種 {seed}・座標 ({u}, {v})]"));
    SmallXXHash hash = SmallXXHash.Seed(seed);
    Console.WriteLine($"出発 {hash.accumulator:X8}");
    hash = hash.Eat(u);
    Console.WriteLine($"列の後 {hash.accumulator:X8}");
    hash = hash.Eat(v);
    Console.WriteLine($"行の後 {hash.accumulator:X8}");
    uint value = hash;
    Console.WriteLine($"仕上げ {value:X8}");
    Console.WriteLine($"赤 {GetByte(value, 0)}・緑 {GetByte(value, 1)}");
    Console.WriteLine($"青 {GetByte(value, 2)}・高さ用 {GetByte(value, 3)}");
    float height = GetByte(value, 3) / 255f - 0.5f;
    Console.WriteLine(FormattableString.Invariant($"高さ {height:F3}"));
}

// 右から数えて index 番目(0 から)のバイトを取り出す
static uint GetByte(uint value, int index)
{
    return (value >> (8 * index)) & 255u;
}

readonly struct SmallXXHash
{
    const uint PrimeB = 0b10000101111010111100101001110111;
    const uint PrimeC = 0b11000010101100101010111000111101;
    const uint PrimeD = 0b00100111110101001110101100101111;
    const uint PrimeE = 0b00010110010101100110011110110001;

    public readonly uint accumulator;

    SmallXXHash(uint accumulator) => this.accumulator = accumulator;

    public static SmallXXHash Seed(int seed) =>
        new SmallXXHash(unchecked((uint)seed + PrimeE));

    static uint RotateLeft(uint data, int steps) =>
        (data << steps) | (data >> (32 - steps));

    public SmallXXHash Eat(int data)
    {
        uint mixed = unchecked(accumulator + (uint)data * PrimeC);
        return new SmallXXHash(unchecked(RotateLeft(mixed, 17) * PrimeD));
    }

    // uint に代入するときに、最後の仕上げをする
    public static implicit operator uint(SmallXXHash hash)
    {
        uint value = hash.accumulator;
        value ^= value >> 15;
        value = unchecked(value * PrimeB);
        value ^= value >> 13;
        value = unchecked(value * PrimeC);
        value ^= value >> 16;
        return value;
    }
}
