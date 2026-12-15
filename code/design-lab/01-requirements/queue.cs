int left = 3;
foreach (int want in new[] { 2, 2, 1 })
{
    int give = Take(left, want);
    left -= give;
    Console.WriteLine($"希望{want}枚、渡す{give}枚、残り{left}枚");
}

static int Take(int left, int want)
{
    if (want < 1 || want > 3 || want > left) return 0;
    return want;
}
