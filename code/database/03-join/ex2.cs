var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
foreach (var (key, name) in teas.OrderBy(t => t.Key))
{
    var hits = brews.Where(b => b.Tea == key && b.Score >= 4).ToArray();
    if (hits.Length == 0) Console.WriteLine($"{name} なし");
    foreach (var b in hits) Console.WriteLine($"{name} {b.Id}");
}
