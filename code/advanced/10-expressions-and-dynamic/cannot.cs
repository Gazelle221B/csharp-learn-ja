using System.Linq.Expressions;

Try(f => f.Price > 99);
Try(f => Shop.IsSale(f));

// 倉庫の言葉に書き直せるかを試す
static void Try(Expression<Func<Fruit, bool>> filter)
{
    Console.WriteLine(filter);
    try
    {
        Console.WriteLine($"  注文票: {Translate(filter.Body)}");
    }
    catch (NotSupportedException ex)
    {
        Console.WriteLine($"  訳せない: {ex.Message}");
    }
}

static string Translate(Expression node) => node switch
{
    MemberExpression item => item.Member.Name,
    ConstantExpression value => $"{value.Value}",
    BinaryExpression { NodeType: ExpressionType.GreaterThan } b =>
        $"{Translate(b.Left)} > {Translate(b.Right)}",
    _ => throw new NotSupportedException(node.NodeType.ToString()),
};

record Fruit(string Name, int Price, int Stock);

static class Shop
{
    // 店の中だけで決めた「特売」の決まり。倉庫はこのメソッドを知らない
    public static bool IsSale(Fruit f) => f.Stock > 5;
}
