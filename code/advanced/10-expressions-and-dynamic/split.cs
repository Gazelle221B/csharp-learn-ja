using System.Linq.Expressions;

Fruit[] shelf =
[
    new("柿", 120, 3), new("桃", 300, 0), new("梨", 80, 9),
    new("栗", 150, 7), new("柚", 90, 7),
];
var warehouse = new Warehouse(shelf);

// 訳せる条件だけを倉庫に頼み、訳せない条件は届いた後に手元で調べる
Fruit[] picked = warehouse.Ask(f => f.Price > 99);
Console.WriteLine($"  届いた数: {picked.Length}");
var sale = picked.Where(Shop.IsSale);
Console.WriteLine($"特売: {string.Join(",", sale.Select(f => f.Name))}");

record Fruit(string Name, int Price, int Stock);

static class Shop
{
    public static bool IsSale(Fruit f) => f.Stock > 5;
}

class Warehouse(Fruit[] shelf)
{
    public Fruit[] Ask(Expression<Func<Fruit, bool>> filter)
    {
        Console.WriteLine($"注文票: {Translate(filter.Body)}");
        return shelf.Where(filter.Compile()).ToArray();
    }

    static string Translate(Expression node) => node switch
    {
        MemberExpression item => item.Member.Name,
        ConstantExpression value => $"{value.Value}",
        BinaryExpression { NodeType: ExpressionType.GreaterThan } b =>
            $"{Translate(b.Left)} > {Translate(b.Right)}",
        _ => throw new NotSupportedException(node.NodeType.ToString()),
    };
}
