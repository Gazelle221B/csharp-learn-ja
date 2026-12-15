double limit = Math.Cos(60 * Math.PI / 180);
foreach (var (x, y) in new[] { (3, 4), (1, 4), (-3, 0), (0, 0) })
{
    double length = Math.Sqrt(x * x + y * y);
    bool inside = length > 0 && x / length >= limit;
    Console.WriteLine($"({x}, {y}) {inside}");
}
