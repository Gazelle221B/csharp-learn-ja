int ux = 0, uy = 2;
int vx = -2, vy = 0;
foreach (var (x, y) in new[] { (0, 0), (1, 0), (0, 1), (2, 1) })
{
    int wx = 5 + x * ux + y * vx;
    int wy = 1 + x * uy + y * vy;
    Console.WriteLine($"({x}, {y}) → ({wx}, {wy})");
}
