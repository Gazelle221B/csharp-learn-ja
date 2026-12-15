var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
foreach (int id in new[] { 13, 15 })
{
    var draft = new Dictionary<int, int?>(scores);
    draft.Remove(14);
    if (draft.TryAdd(id, 2)) scores = draft;
    Console.WriteLine(string.Join(" ", scores.Keys.OrderBy(k => k)));
}
