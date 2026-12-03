Customer[] customers = [new(1, "春子"), new(2, "夏男"), new(3, "秋子")];
Order[] orders = [new(1, "ペン"), new(1, "ノート"), new(3, "定規")];

// Join: 両方に存在するキーで組み合わせる(内部結合)
var pairs = customers.Join(
    orders,
    c => c.Id,
    o => o.CustomerId,
    (c, o) => $"{c.Name}: {o.Item}");
foreach (var p in pairs) Console.WriteLine(p);

// 注文のない顧客も残したいときは GroupJoin
Console.WriteLine("--");
var all = customers.GroupJoin(
    orders,
    c => c.Id,
    o => o.CustomerId,
    (c, os) => $"{c.Name}: {os.Count()} 件");
foreach (var line in all) Console.WriteLine(line);

record Customer(int Id, string Name);
record Order(int CustomerId, string Item);
