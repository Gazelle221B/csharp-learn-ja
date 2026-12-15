int px = 4, py = 3;
foreach (var (x, y) in new[] { (1, 0), (0, 2), (-1, 1) })
{
    int wx = px - y, wy = py + x;
    Console.WriteLine($"({wx}, {wy})");
}
