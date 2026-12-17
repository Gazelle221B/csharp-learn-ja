var items = new List<Item>
{
    new("pen", 3),
    new("note", 2),
    new("pen", 5),
    new("clip", 4),
    new("note", 1),
};

var totals = new Dictionary<string, int>();
foreach (var (name, count) in items)
{
    totals[name] = totals.GetValueOrDefault(name) + count;
}

foreach (var (name, total) in totals)
{
    Console.WriteLine($"{name}: {total}");
}

record Item(string Name, int Count);
