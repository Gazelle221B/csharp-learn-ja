(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
foreach (var g in brews.GroupBy(b => b.Tea).OrderBy(g => g.Key))
    Console.WriteLine($"{g.Key} {g.Count()} {g.Count(b => b.Score != null)}");
