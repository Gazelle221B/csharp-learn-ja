// 終わりのないシーケンスも、必要な分だけ取り出すなら問題ない
int printed = 0;
foreach (var f in Fibonacci())
{
    Console.Write($"{f} ");
    printed++;
    if (printed == 10) break; // break しないと永遠に続く
}
Console.WriteLine();

// 必要な分だけリストに保存すれば、あとでまとめて表示できる
var firstFive = new List<long>();
foreach (long f in Fibonacci())
{
    firstFive.Add(f);
    if (firstFive.Count == 5) break;
}
Console.WriteLine(string.Join(",", firstFive));

static IEnumerable<long> Fibonacci()
{
    long a = 0, b = 1;
    while (true)
    {
        yield return a;
        (a, b) = (b, a + b);
    }
}
