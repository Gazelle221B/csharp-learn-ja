var points = new[] { (2, 1, 4), (0, 0, 0), (4, 0, 3), (0, 0, 9) };
foreach (var (x, y, z) in points)
{
    if (z < 1 || z > 8)
    {
        Console.WriteLine("奥行き外");
        continue;
    }
    double u = 160 + 120.0 * x / z;
    double v = 90 - 120.0 * y / z;
    bool inside = u >= 0 && u < 320 && v >= 0 && v < 180;
    Console.WriteLine($"({u}, {v}) {inside}");
}
