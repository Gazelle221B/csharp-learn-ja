double x = 0, y = 0;
for (int i = 0; i < 4; i++)
{
    double dx = 6 - x, dy = 8 - y;
    double length = Math.Sqrt(dx * dx + dy * dy);
    if (length > 0)
    {
        double step = Math.Min(4, length);
        x += dx / length * step;
        y += dy / length * step;
    }
    Console.WriteLine(FormattableString.Invariant($"({x:0.0}, {y:0.0})"));
}
