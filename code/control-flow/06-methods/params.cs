// params を付けると、引数を好きな個数並べて渡せる(中身は配列)。
Console.WriteLine(Sum());
Console.WriteLine(Sum(5));
Console.WriteLine(Sum(1, 2, 3, 4));

// 配列をそのまま渡すこともできる。
int[] scores = { 70, 80, 90 };
Console.WriteLine(Sum(scores));

// params は最後のパラメーターにだけ付けられる。
Console.WriteLine(Join("-", "a", "b", "c"));

int Sum(params int[] values)
{
    int total = 0;
    foreach (int v in values)
    {
        total += v;
    }
    return total;
}

string Join(string separator, params string[] parts)
{
    return string.Join(separator, parts);
}
