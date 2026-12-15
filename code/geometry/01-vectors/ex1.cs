int x = 4, y = 2;
foreach (var (tx, ty) in new[] { (1, 6), (4, 2), (8, 2) })
{
    int dx = tx - x, dy = ty - y;
    Console.WriteLine($"({dx}, {dy}) 距離 {Math.Sqrt(dx * dx + dy * dy)}");
}
