int count = 0;
foreach (int change in new[] { 1, 1, -1 })
{
    count = Math.Clamp(count + change, 0, 3);
    Console.WriteLine($"{count}個 合計{count * 180}円");
}
