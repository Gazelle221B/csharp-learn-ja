(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var counts = brews.GroupBy(b => b.Tea)
    .Select(g => (Tea: g.Key, Cups: g.Count()));
foreach (var c in counts.Where(c => c.Cups >= 2))
    Console.WriteLine($"{c.Tea} {c.Cups}");
