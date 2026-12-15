(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var rows = brews.Where(b => b.Tea == 1)
    .OrderBy(b => b.Sec).ThenBy(b => b.Id).Take(2);
foreach (var b in rows) Console.WriteLine($"{b.Id} {b.Sec}");
