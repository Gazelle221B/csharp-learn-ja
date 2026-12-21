#define TRIAL

// 確かめる側(書き換えない)。#define TRIAL がある演習 1 はお試し版、ない演習 2 は製品版
foreach (int count in new[] { 1, 3, 4, 10, 11, int.MaxValue })
{
    Console.WriteLine($"{count} 個");
    Order(count);
}

static void Order(int count)
{
    // TODO: TRIAL があるときは「お試し版」、ないときは「製品版」と表示する
    // TODO: お試し版で 4 個以上なら、「受け付け」ではなく「3 個まで」と表示する
    Console.WriteLine("  受け付け");
}
