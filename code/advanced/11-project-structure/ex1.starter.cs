// 確かめる側(書き換えない)。採点では、このコードを 2 回動かす。
// 1 回目は先頭に #define TRIAL を足してお試し版、2 回目は足さずに製品版
foreach (int count in new[] { 1, 2, 3, 4, 11, int.MaxValue })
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
