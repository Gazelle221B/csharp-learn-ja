var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
var ids = new HashSet<int> { 11, 12, 13, 14 };
foreach (var (id, tea) in new[] { (13, 1), (15, 8), (15, 3) })
{
    if (!teas.ContainsKey(tea)) Console.WriteLine($"茶葉なし {tea}");
    else if (!ids.Add(id)) Console.WriteLine($"重複 {id}");
    else Console.WriteLine($"受付 {id}");
}
