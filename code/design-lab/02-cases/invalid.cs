foreach (int left in new[] { 2, 0, -1 })
{
    try
    {
        int give = Take(left, 1);
        Console.WriteLine($"残り{left}枚 → 渡す{give}枚");
    }
    catch (ArgumentOutOfRangeException e)
    {
        Console.WriteLine($"範囲の誤り: {e.ParamName}");
    }
}

static int Take(int left, int want)
{
    if (left < 0) throw new ArgumentOutOfRangeException(nameof(left));
    return want >= 1 && want <= 3 && want <= left ? want : 0;
}
