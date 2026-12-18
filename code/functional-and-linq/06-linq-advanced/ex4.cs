// 夏男には注文がない。番号 4 の注文には、顧客がいない
Customer[] customers = [new(1, "春子"), new(2, "夏男"), new(3, "秋代")];
Order[] orders = [new(3, "本"), new(1, "傘"), new(3, "ペン"), new(4, "皿")];

IEnumerable<string> lines = customers.Join(
    orders,
    c => c.Id,
    o => o.CustomerId,
    (c, o) => $"{c.Name}: {o.Item}");

// 確かめる側(書き換えない)
foreach (string line in lines)
{
    Console.WriteLine(line);
}
Console.WriteLine($"{lines.Count()} 件");

record Customer(int Id, string Name);
record Order(int CustomerId, string Item);
