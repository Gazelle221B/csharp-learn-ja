var snacks = new[]
{
    new Snack("焼き団子", 120),
    new Snack("せんべい", 80),
    new Snack("ほうじ茶", 160),
    new Snack("最中", 200)
};

if (!int.TryParse(Console.ReadLine(), out int budget)
    || budget < 0 || budget > 10000)
{
    Console.WriteLine("入力エラー");
    return;
}

string[] names = snacks
    .Where(snack => snack.Price <= budget)
    .Select(snack => snack.Name)
    .ToArray();

if (names.Length == 0)
{
    Console.WriteLine("候補なし");
    return;
}

foreach (string name in names)
{
    Console.WriteLine(name);
}

record Snack(string Name, int Price);
