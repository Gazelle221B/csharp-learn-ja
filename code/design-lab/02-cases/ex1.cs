var cases = new[] { (0, 0), (1, 1), (2, 2), (3, 0), (4, 0) };
foreach (var (want, expected) in cases)
{
    int actual = Take(2, want);
    if (actual != expected)
        Console.WriteLine($"{want}枚 期待{expected} 実際{actual}");
}

static int Take(int left, int want) =>
    want >= 1 && want <= 3 && want < left ? want : 0;
