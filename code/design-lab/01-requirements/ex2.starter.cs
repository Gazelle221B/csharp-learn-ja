int left = 5;
foreach (int want in new[] { 4, 3, 3, 2 })
{
    int give = Amount(left, want);
    left -= give;
    Console.WriteLine($"{give}枚渡す 残り{left}枚");
}

static int Amount(int left, int want)
{
    // TODO: 一組に渡す枚数を返す
    return 0;
}
