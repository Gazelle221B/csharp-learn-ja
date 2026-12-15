(string Room, decimal[] Red)[] rooms =
[
    ("模型", [0.8m, 0.7m, 0.6m, 0.4m]),
    ("別室", [0.6m, 0.5m, 0.7m, 0.3m])
];
bool[] truth = [true, true, false, false];
decimal limit = 1.0m;
foreach (var room in rooms)
{
    int miss = 0, falseAlarm = 0;
    for (int i = 0; i < room.Red.Length; i++)
    {
        decimal score = 2 * room.Red[i] - 0.4m + 0.1m;
        bool guess = score >= limit;
        if (truth[i] && !guess) miss++;
        if (!truth[i] && guess) falseAlarm++;
    }
    Console.WriteLine($"{room.Room}: 見逃し {miss} / 誤検出 {falseAlarm}");
}
