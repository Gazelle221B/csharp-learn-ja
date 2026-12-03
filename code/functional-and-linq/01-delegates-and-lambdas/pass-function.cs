// 「何をするか」を引数で受け取れば、繰り返しの部分を使い回せる
int[] numbers = [1, 2, 3, 4, 5, 6];

Console.WriteLine(string.Join(" ", Transform(numbers, n => n * 10)));
Console.WriteLine(string.Join(" ", Transform(numbers, n => n + 1)));
Console.WriteLine(string.Join(" ", Filter(numbers, n => n % 2 == 0)));

static List<int> Transform(int[] source, Func<int, int> f)
{
    var result = new List<int>();
    foreach (var n in source)
    {
        result.Add(f(n));
    }
    return result;
}

static List<int> Filter(int[] source, Func<int, bool> predicate)
{
    var result = new List<int>();
    foreach (var n in source)
    {
        if (predicate(n)) result.Add(n);
    }
    return result;
}
