var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
var ids = new HashSet<int>();
foreach (var (id, tea) in new[] { (15, 8), (15, 3), (15, 1), (16, 2) })
{
    if (teas.ContainsKey(tea) && ids.Add(id))
        Console.WriteLine($"{id} {teas[tea]}");
}
