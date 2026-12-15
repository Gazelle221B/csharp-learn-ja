// ビットが 1 本増えるたびに、作れる並びは 2 倍になる
int patterns = 1;
for (int bits = 1; bits <= 8; bits++)
{
    patterns *= 2;
    Console.WriteLine($"{bits} ビット: {patterns} 通り");
}

// 同じ 8 ビットでも、どこからどこまでを表すかは型が決める
Console.WriteLine($"byte  {byte.MinValue}〜{byte.MaxValue}");
Console.WriteLine($"sbyte {sbyte.MinValue}〜{sbyte.MaxValue}");
