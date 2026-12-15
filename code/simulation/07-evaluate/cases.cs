decimal[] scores = [1.3m, 0.9m, 1.1m, 0.4m, 1.0m, 0.6m];
bool[] truth = [true, true, false, false, true, false];
for (int i = 0; i < scores.Length; i++)
{
    bool guess = scores[i] >= 1.0m;
    if (guess == truth[i]) continue;
    string reason = guess ? "誤検出" : "見逃し";
    Console.WriteLine($"札 {i}: {reason}");
}
