foreach (var (x, y, z) in new[] { (-1, 1, 4), (0, -1, 2), (2, 0, 8) })
{
    double u = 160 + 120.0 * x / z;
    double v = 90 - 120.0 * y / z;
    Console.WriteLine($"({u}, {v})");
}
