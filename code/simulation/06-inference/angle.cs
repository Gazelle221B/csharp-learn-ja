decimal[] reds = [0m, 0.5m, 1m];
foreach (decimal red in reds)
{
    decimal angle = 40 * red - 10;
    Console.WriteLine(FormattableString.Invariant($"{red:G} → {angle:G} 度"));
}
