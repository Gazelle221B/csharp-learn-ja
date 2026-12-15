decimal[] scores = [0.9m, 1.0m, 1.3m, 0.4m];
foreach (decimal limit in new[] { 0.9m, 1.0m, 1.1m })
{
    int count = 0;
    foreach (decimal score in scores)
    {
        // TODO: 夕焼けと判定したときだけ数える。
    }
    Console.WriteLine(FormattableString.Invariant($"{limit}: {count} 枚"));
}
