var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
foreach (int id in new[] { 13, 15 })
{
    // TODO: 写しから 14 を消し、id を 2 点で追加できたら写しを採用
    Console.WriteLine(string.Join(" ", scores.Keys.OrderBy(k => k)));
}
