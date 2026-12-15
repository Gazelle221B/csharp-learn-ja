double x = 1, y = 1;
double dx = 4 - x, dy = 5 - y;
double length = Math.Sqrt(dx * dx + dy * dy);
if (length > 0)
{
    double step = Math.Min(2, length);
    x += dx / length * step;
    y += dy / length * step;
}
Console.WriteLine(FormattableString.Invariant($"次 ({x:0.0}, {y:0.0})"));
