(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var groups = brews.Where(b => b.Sec >= 60).GroupBy(b => b.Tea);
foreach (var g in groups)
    if (g.Count() >= 2) Console.WriteLine($"{g.Key} {g.Count()}");
