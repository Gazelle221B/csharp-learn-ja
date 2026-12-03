// 終わりのないシーケンスも、必要な分だけ取り出すなら問題ない
int printed = 0;
foreach (var f in Fibonacci())
{
    Console.Write($"{f} ");
    printed++;
    if (printed == 10) break; // break しないと永遠に続く
}
Console.WriteLine();

// LINQ の Take を使うと、取り出す個数を指定できる(次のモジュールで詳しく扱う)
Console.WriteLine(string.Join(",", Fibonacci().Take(5)));

static IEnumerable<long> Fibonacci()
{
    long a = 0, b = 1;
    while (true)
    {
        yield return a;
        (a, b) = (b, a + b);
    }
}
