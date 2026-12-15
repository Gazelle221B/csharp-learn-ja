decimal[] scores = [1.3m, 0.9m, 1.1m, 0.4m, 1.0m, 0.6m];
bool[] truth = [true, true, false, false, true, false];
int hit = 0, miss = 0, falseAlarm = 0, other = 0;
for (int i = 0; i < scores.Length; i++)
{
    bool guess = scores[i] >= 1.0m;
    if (truth[i] && guess) hit++;
    else if (truth[i]) miss++;
    else if (guess) falseAlarm++;
    else other++;
}
Console.WriteLine($"夕焼けの正解 {hit} / 見逃し {miss}");
Console.WriteLine($"誤検出 {falseAlarm} / その他の正解 {other}");
