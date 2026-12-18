// ちょうど 1000 円の注文 A-7 もある
Order[] orders =
[
    new("A-1", 1200), new("A-2", 300), new("A-3", 4500),
    new("A-4", 800), new("A-5", 2600), new("A-6", 150),
    new("A-7", 1000),
];

// TODO 1: 1000 円以上の注文だけを集める
List<Order> big = [];
// TODO 2: big を金額の高い順に並べ、上位 2 件にする
IEnumerable<Order> top = big;
// TODO 3: big の金額を合計する
int total = 0;

// 確かめる側(書き換えない)
foreach (Order o in top)
{
    Console.WriteLine(o.Id);
}
Console.WriteLine($"合計: {total}");

record Order(string Id, int Amount);
