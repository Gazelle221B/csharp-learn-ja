int radius = 2;
foreach (var (x, y) in new[] { (6, 2), (6, 5), (3, 2), (8, 2) })
{
    if (x + radius < 1 || x - radius > 4 ||
        y + radius < 1 || y - radius > 3)
    {
        Console.WriteLine("候補外");
        continue;
    }
    int dx = x - Math.Clamp(x, 1, 4);
    int dy = y - Math.Clamp(y, 1, 3);
    int d2 = dx * dx + dy * dy;
    Console.WriteLine($"距離の2乗 {d2} 接触 {d2 <= radius * radius}");
}
