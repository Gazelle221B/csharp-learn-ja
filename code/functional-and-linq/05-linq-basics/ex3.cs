Order[] orders =
[
    new("A-1", 1200), new("A-2", 300), new("A-3", 4500),
    new("A-4", 800), new("A-5", 2600), new("A-6", 150),
];

var big = orders.Where(o => o.Amount >= 1000).ToList();

foreach (var o in big.OrderByDescending(o => o.Amount).Take(2))
{
    Console.WriteLine(o.Id);
}
Console.WriteLine($"合計: {big.Sum(o => o.Amount)}");

record Order(string Id, int Amount);
