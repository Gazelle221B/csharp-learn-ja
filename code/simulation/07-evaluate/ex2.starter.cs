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
        // TODO: 両室で同じ式と境目を使い、二種類の外れを数える。
    }
    Console.WriteLine($"{room.Room}: 見逃し {miss} / 誤検出 {falseAlarm}");
}
