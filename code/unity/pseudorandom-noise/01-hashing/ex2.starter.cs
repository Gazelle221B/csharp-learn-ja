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
    // TODO: 8 桁ずつずらしてから、下の 8 ビットを残す
    return value;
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
        // TODO: 左からはみ出した桁を、右の空いた場所へ戻す
        data << steps;

    public SmallXXHash Eat(int data)
    {
        // TODO: C を掛けて足す → 左へ 17 回す → D を掛ける
        return this;
    }

    // uint に代入するときに、最後の仕上げをする
    public static implicit operator uint(SmallXXHash hash)
    {
        uint value = hash.accumulator;
        // TODO: 15 ずらして ^、B を掛ける、13 ずらして ^、C を掛ける、
        // 16 ずらして ^ の順に混ぜる

        return value;
    }
}
