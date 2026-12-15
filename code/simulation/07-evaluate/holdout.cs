int Hits(decimal[] scores, bool[] truth, decimal limit)
{
    int hits = 0;
    for (int i = 0; i < scores.Length; i++)
        if ((scores[i] >= limit) == truth[i]) hits++;
    return hits;
}

bool[] labels = [true, true, false, false];
decimal[] tuning = [1.2m, 0.9m, 0.8m, 0.4m];
decimal[] final = [1.1m, 1.0m, 0.9m, 0.5m];
decimal chosen = 0.9m;
Console.WriteLine($"調整用 {Hits(tuning, labels, chosen)} / 4");
Console.WriteLine($"最終用 {Hits(final, labels, chosen)} / 4");
