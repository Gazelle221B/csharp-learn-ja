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
    var hits = brews.Where(b => b.Tea == key).ToArray();
    // TODO: 上の条件に 4 点以上を加え、該当なしの行も残す
    foreach (var b in hits) Console.WriteLine($"{name} {b.Id}");
}
