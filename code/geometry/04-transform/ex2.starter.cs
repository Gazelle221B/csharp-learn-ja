double scale = 2;
foreach (var (wx, wy) in new[] { (5, 1), (3, 5), (7, 3) })
{
    int dx = wx - 5, dy = wy - 1;
    // TODO: 原点からの差を右に 90 度回し、倍率を戻す
    double x = dx, y = dy;
    Console.WriteLine($"({x}, {y})");
}
