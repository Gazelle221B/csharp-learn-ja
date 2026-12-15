var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
foreach (int id in new[] { 14, 12, 99, 12 })
{
    if (scores.TryGetValue(id, out var old) && old is null)
    {
        scores[id] = 3;
        Console.WriteLine($"{id} {scores[id]}");
    }
}
