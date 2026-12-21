using System.Linq.Expressions;

// 確かめる側。書き換えない
Check(1, f => f.Price > 99);
Check(2, f => f.Stock < 5 && f.Price > 99);
Check(3, f => f.Name == "柿");
Check(4, f => 99 < f.Price);
Check(5, f => f.Price == 120);
Check(6, f => f.Name.Length > 1);
Check(7, f => Shop.IsSale(f));
Check(8, f => f.Price > 99 || f.Stock < 5);
Check(9, f => f.Stock < 5 && Shop.IsSale(f));
Check(10, f => f.Name == null);
Check(11, f => f.Price > 99 && true);

void Check(int number, Expression<Func<Fruit, bool>> filter)
{
    Console.WriteLine($"条件 {number}");
    Console.WriteLine("  " + (Translate(filter.Body) ?? "訳せない"));
}

// 倉庫の言葉に書き直す。訳せない所があれば null を返す
string? Translate(Expression node) => node switch
{
    // TODO: f の項目だけを訳す。f.Name.Length のような、項目の項目は訳さない
    MemberExpression item => item.Member.Name,
    // TODO: 文字列の定数は ' で囲む。int と文字列のほかの定数は訳さない
    ConstantExpression value => $"{value.Value}",
    BinaryExpression { NodeType: ExpressionType.GreaterThan } b =>
        $"{Translate(b.Left)} > {Translate(b.Right)}",
    // TODO: < と == と && も訳す。片側でも訳せなければ、全体を訳さない
    _ => null,
};

// 書き換えない
record Fruit(string Name, int Price, int Stock);

static class Shop
{
    public static bool IsSale(Fruit f) => f.Stock > 5;
}
