int limit = 3;
bool Accept(int n) => n >= 1 && n < limit;
var tests = new[] { (0, false), (1, true), (3, true), (4, false) };
int failures = 0;
foreach (var (n, expected) in tests)
{
    if (Accept(n) == expected) continue;
    Console.WriteLine($"不一致 {n}個");
    failures++;
}
Console.WriteLine(failures == 0 ? "配信へ" : "配信を保留");
