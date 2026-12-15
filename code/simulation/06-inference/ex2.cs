decimal[] scores = [0.9m, 1.0m, 1.3m, 0.4m];
foreach (decimal limit in new[] { 0.9m, 1.0m, 1.1m })
{
    int count = 0;
    foreach (decimal score in scores)
    {
        if (score >= limit) count++;
    }
    Console.WriteLine(FormattableString.Invariant($"{limit}: {count} 枚"));
}
