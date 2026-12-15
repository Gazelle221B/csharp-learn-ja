double start = 1, end = 9;
double wall = 5, radius = 1;
bool At(double x) => Math.Abs(x - wall) <= radius;

Console.WriteLine($"両端のどちらか {At(start) || At(end)}");
if (start + radius < wall && end + radius >= wall)
{
    double t = (wall - radius - start) / (end - start);
    Console.WriteLine(FormattableString.Invariant($"最初の接触 {t:0.000}"));
}
