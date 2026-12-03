// プロパティパターン: 「このプロパティがこの値のとき」と書く。
var orders = new[]
{
    new Order("A-1", 12000, new Customer("Aki", true)),
    new Order("A-2", 3000, new Customer("Ben", false)),
    new Order("A-3", 60000, new Customer("Chika", false)),
};

foreach (var o in orders)
{
    Console.WriteLine($"{o.Id}: 送料 {ShippingFee(o)} 円");
}

int ShippingFee(Order o) => o switch
{
    { Customer.IsMember: true } => 0,            // 入れ子のプロパティも書ける
    { Total: >= 50000 } => 0,
    { Total: >= 10000 } => 300,
    _ => 800,
};

// 位置パターン: record の分解と同じ並びで書く。
var point = new Point(0, 5);
string where = point switch
{
    (0, 0) => "原点",
    (0, _) => "Y 軸の上",
    (_, 0) => "X 軸の上",
    _ => "どこか",
};
Console.WriteLine(where);

// タプルに対するパターン
string Janken((string, string) hands) => hands switch
{
    ("グー", "チョキ") or ("チョキ", "パー") or ("パー", "グー") => "1 人目の勝ち",
    var (a, b) when a == b => "あいこ",
    _ => "2 人目の勝ち",
};
Console.WriteLine(Janken(("グー", "チョキ")));
Console.WriteLine(Janken(("パー", "パー")));
Console.WriteLine(Janken(("グー", "パー")));

record Customer(string Name, bool IsMember);
record Order(string Id, int Total, Customer Customer);
record Point(int X, int Y);
