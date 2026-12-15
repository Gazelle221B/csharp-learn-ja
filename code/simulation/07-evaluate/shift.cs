decimal[] reds = [0.8m, 0.7m, 0.6m, 0.4m];
bool[] truth = [true, true, false, false];
foreach (decimal loss in new[] { 0m, 0.2m })
{
    int miss = 0;
    foreach (int i in Enumerable.Range(0, reds.Length))
    {
        decimal red = reds[i] - loss;
        decimal score = 2 * red - 0.4m + 0.1m;
        if (truth[i] && score < 1.0m) miss++;
    }
    Console.WriteLine(FormattableString.Invariant($"赤の減少 {loss}: 見逃し {miss}"));
}
