// yield break で、途中でシーケンスを終わらせる
Console.WriteLine(string.Join(",", UntilNegative([3, 1, 4, -1, 5, 9])));
Console.WriteLine("[" + string.Join(",", UntilNegative([-2, 7])) + "]"); // 空

// 条件に合うものだけを返すフィルターも、イテレーターなら短く書ける
Console.WriteLine(string.Join(",", MultiplesOf(3, 20)));

static IEnumerable<int> UntilNegative(int[] source)
{
    foreach (var n in source)
    {
        if (n < 0) yield break;
        yield return n;
    }
}

static IEnumerable<int> MultiplesOf(int step, int limit)
{
    for (int i = 1; i <= limit; i++)
    {
        if (i % step == 0) yield return i;
    }
}
