int fx = 2, fy = 1;
foreach (var (x, y) in new[] { (4, 1), (1, 4), (1, 1) })
{
    int dx = x - 2, dy = y - 2;
    int dot = fx * dx + fy * dy;
    Console.WriteLine($"{dot} {dot > 0}");
}
