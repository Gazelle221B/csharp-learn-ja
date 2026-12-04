// yield return を使うメソッドは、1 つずつ値を返すイテレーターになる
foreach (var n in OneTwoThree())
{
    Console.WriteLine($"受け取った: {n}");
}

Console.WriteLine("---");
Console.WriteLine(string.Join(",", Range(5, 4)));

static IEnumerable<int> OneTwoThree()
{
    Console.WriteLine("  1 を返す直前");
    yield return 1;
    Console.WriteLine("  2 を返す直前");
    yield return 2;
    Console.WriteLine("  3 を返す直前");
    yield return 3;
    Console.WriteLine("  終わり");
}

static IEnumerable<int> Range(int start, int count)
{
    for (int i = 0; i < count; i++)
    {
        yield return start + i;
    }
}
