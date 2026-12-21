// 確かめる側(書き換えない)。採点では、このコードを 2 回動かす。
// 1 回目は先頭に #define TRIAL を足してお試し版、2 回目は足さずに製品版
foreach (int count in new[] { 1, 2, 3, 4, 11, int.MaxValue })
{
    Console.WriteLine($"{count} 個");
    Order(count);
}

static void Order(int count)
{
#if TRIAL
    string edition = "お試し版";
    bool tooMany = count > 3;
#else
    string edition = "製品版";
    bool tooMany = false;
#endif
    if (tooMany)
    {
        Console.WriteLine($"  {edition}: 3 個まで");
        return;
    }
    Console.WriteLine($"  {edition}: 受け付け");
}
