int count = 0;
foreach (int delta in new[] { -1, 1, 1, 1, -1 })
{
    int next = Math.Clamp(count + delta, 0, 2);
    if (next == count) continue;
    count = next;
    Console.WriteLine($"{count}個 {count * 180}円");
}
