(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var pending = brews.Where(b => b.Score is null);
foreach (var b in pending)
    Console.WriteLine($"候補 {b.Id}");
Console.WriteLine($"条件なし {brews.Length} 件");
