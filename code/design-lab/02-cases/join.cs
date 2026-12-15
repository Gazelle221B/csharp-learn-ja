int left = 3;
foreach (var (want, expected) in new[] { (2, 1), (2, 1), (1, 0) })
{
    int give = Take(left, want);
    left -= give;
    Console.WriteLine($"希望{want}枚 残り{left}枚 一致={left == expected}");
}

static int Take(int left, int want) =>
    want >= 1 && want <= 3 && want <= left ? want : 0;
