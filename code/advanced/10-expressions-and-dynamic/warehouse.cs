using System.Linq.Expressions;

Fruit[] shelf =
[
    new("柿", 120, 3), new("桃", 300, 0), new("梨", 80, 9),
    new("栗", 150, 2), new("柚", 90, 7),
];
var warehouse = new Warehouse(shelf);

Console.WriteLine("全部もらって手元で調べる");
Fruit[] all = warehouse.TakeAll();
Console.WriteLine($"  届いた数: {all.Length}");
Console.WriteLine($"  残した数: {all.Count(f => f.Price > 99)}");

Console.WriteLine("条件ごと倉庫に頼む");
Fruit[] picked = warehouse.Ask(f => f.Price > 99);
Console.WriteLine($"  届いた数: {picked.Length}");

record Fruit(string Name, int Price, int Stock);

class Warehouse(Fruit[] shelf)
{
    public Fruit[] TakeAll() => shelf;

    // 条件を式ツリーで受け取り、倉庫の言葉の注文票に書き直す
    public Fruit[] Ask(Expression<Func<Fruit, bool>> filter)
    {
        Console.WriteLine($"  注文票: {Translate(filter.Body)}");
        // 本物の倉庫なら注文票を読んで選ぶ。この模型では、元の式ツリーを Compile して選ぶ
        return shelf.Where(filter.Compile()).ToArray();
    }

    static string Translate(Expression node) => node switch
    {
        MemberExpression item => item.Member.Name,
        ConstantExpression value => $"{value.Value}",
        BinaryExpression { NodeType: ExpressionType.GreaterThan } b =>
            $"{Translate(b.Left)} > {Translate(b.Right)}",
        BinaryExpression { NodeType: ExpressionType.LessThan } b =>
            $"{Translate(b.Left)} < {Translate(b.Right)}",
        _ => throw new NotSupportedException(node.NodeType.ToString()),
    };
}
