#define TRIAL

// 確かめる側(書き換えない)。#define TRIAL がある演習 1 はお試し版、ない演習 2 は製品版
foreach (int count in new[] { 1, 3, 4, 10, 11, int.MaxValue })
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
