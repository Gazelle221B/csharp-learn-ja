var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
scores.Add(15, null);
Console.WriteLine($"追加後 {scores.Count} 件");
if (scores.ContainsKey(12)) scores[12] = 3;
Console.WriteLine($"12 番 {scores[12]} 点");
scores.Remove(15);
Console.WriteLine($"削除後 {scores.Count} 件");
