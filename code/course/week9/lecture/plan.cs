var kits = new[]
{
    new Kit("紙芝居", 2),
    new Kit("輪投げ", 0),
    new Kit("折り紙セット", 3),
    new Kit("けん玉", 2)
};

var display = kits
    .Where(kit => kit.Count > 0)
    .OrderByDescending(kit => kit.Count)
    .Take(2)
    .ToArray();

foreach (var kit in display)
{
    Console.WriteLine($"{kit.Name}: {kit.Count}個");
}
Console.WriteLine($"在庫合計: {kits.Sum(kit => kit.Count)}個");
Console.WriteLine($"在庫のある品: {kits.Count(kit => kit.Count > 0)}種類");

record Kit(string Name, int Count);
