Kit[] kits =
{
    new Kit("紙芝居", 2),
    new Kit("輪投げ", 0),
    new Kit("折り紙セット", 3)
};

string[] names = kits
    .Where(kit => kit.Count > 0)
    .Select(kit => kit.Name)
    .ToArray();

Console.WriteLine(string.Join("、", names));
Console.WriteLine($"元の品数: {kits.Length}");

record Kit(string Name, int Count);
