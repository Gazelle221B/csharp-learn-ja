double scale = 2;
foreach (var (wx, wy) in new[] { (5, 1), (3, 5), (7, 3) })
{
    int dx = wx - 5, dy = wy - 1;
    double x = dy / scale, y = -dx / scale;
    Console.WriteLine($"({x}, {y})");
}
