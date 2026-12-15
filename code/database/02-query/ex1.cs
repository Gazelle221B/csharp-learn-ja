(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
foreach (var b in brews)
    if (b.Score is null || b.Score < 4)
        Console.WriteLine(b.Id);
