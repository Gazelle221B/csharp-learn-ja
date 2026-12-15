int? last = null;
foreach (int time in new[] { 20, 0, 40, 40 })
{
    if (last is int t && time <= t)
    {
        Console.WriteLine($"保留 {time}");
        continue;
    }
    last = time;
    Console.WriteLine($"採用 {time}");
}
