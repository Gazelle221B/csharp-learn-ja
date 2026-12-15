double x = 0, y = 0;
for (int i = 0; i < 4; i++)
{
    double dx = 6 - x, dy = 8 - y;
    double length = Math.Sqrt(dx * dx + dy * dy);
    // TODO: 残りがあるときだけ、最大4進む
    Console.WriteLine(FormattableString.Invariant($"({x:0.0}, {y:0.0})"));
}
