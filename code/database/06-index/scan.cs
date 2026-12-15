(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
int seen = 0;
int best = 0;
int seconds = -1;
foreach (var b in brews)
{
    seen++;
    if (b.Tea == 1 && (b.Sec > seconds || b.Sec == seconds && b.Id < best))
        (best, seconds) = (b.Id, b.Sec);
}
Console.WriteLine($"確認 {seen} 件");
if (seconds >= 0) Console.WriteLine($"{best} {seconds}");
