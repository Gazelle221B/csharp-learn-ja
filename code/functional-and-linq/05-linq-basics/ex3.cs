// ちょうど 1000 円の注文 A-7 もある
Order[] orders =
[
    new("A-1", 1200), new("A-2", 300), new("A-3", 4500),
    new("A-4", 800), new("A-5", 2600), new("A-6", 150),
    new("A-7", 1000),
];

List<Order> big = orders.Where(o => o.Amount >= 1000).ToList();
IEnumerable<Order> top = big.OrderByDescending(o => o.Amount).Take(2);
int total = big.Sum(o => o.Amount);

// 確かめる側(書き換えない)
foreach (Order o in top)
{
    Console.WriteLine(o.Id);
}
Console.WriteLine($"合計: {total}");

record Order(string Id, int Amount);
