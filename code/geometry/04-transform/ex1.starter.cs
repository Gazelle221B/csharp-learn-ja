int px = 4, py = 3;
foreach (var (x, y) in new[] { (1, 0), (0, 2), (-1, 1) })
{
    // TODO: 左に90度回してから親の原点を足す
    int wx = x, wy = y;
    Console.WriteLine($"({wx}, {wy})");
}
