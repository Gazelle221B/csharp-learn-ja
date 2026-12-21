using System.Linq.Expressions;

// 確かめる側。書き換えない
Check(1, f => f.Price > 99);
Check(2, f => f.Stock < 5 && f.Price > 99);
Check(3, f => f.Price > 99 && f.Stock > 0 && f.Stock < 5);
Check(4, f => f.Name == "柿");
Check(5, f => 99 < f.Price);
Check(6, f => f.Price == 120);
Check(7, f => f.Name.Length > 1);
Check(8, f => Shop.IsSale(f));
Check(9, f => f.Price > Shop.Limit);
Check(10, f => f.Price > 99 || f.Stock < 5);
Check(11, f => f.Price >= 100);
Check(12, f => f.Stock != 0);
Check(13, f => f.Stock < 5 && Shop.IsSale(f));
Check(14, f => f.Name == null);
Check(15, f => f.Price > 99 && true);
Check(16, f => f.Name == "");

void Check(int number, Expression<Func<Fruit, bool>> filter)
{
    Console.WriteLine($"条件 {number}");
    string text = Translate(filter.Body) ?? "訳せない";
    // 1 行が長くならないように、AND の前で行を分けて表示する
    // (この演習の文字列には " AND " が入っていないので、文字列の途中では分かれない)
    Console.WriteLine("  " + text.Replace(" AND ", "\n  AND "));
}

// 倉庫の言葉に書き直す。訳せない所があれば null を返す
string? Translate(Expression node) => node switch
{
    MemberExpression { Expression: ParameterExpression } item => item.Member.Name,
    ConstantExpression { Value: int number } => $"{number}",
    ConstantExpression { Value: string text } => $"'{text}'",
    BinaryExpression b => Join(Translate(b.Left), Word(b.NodeType), Translate(b.Right)),
    _ => null,
};

// 倉庫の言葉のつなぎ方。倉庫の言葉にない物は null
string? Word(ExpressionType type) => type switch
{
    ExpressionType.GreaterThan => ">",
    ExpressionType.LessThan => "<",
    ExpressionType.Equal => "=",
    ExpressionType.AndAlso => "AND",
    _ => null,
};

// 3 つとも訳せたときだけ、空白をはさんでつなぐ
string? Join(string? left, string? word, string? right) =>
    left is null || word is null || right is null ? null : $"{left} {word} {right}";

// 書き換えない
record Fruit(string Name, int Price, int Stock);

static class Shop
{
    public static int Limit => 99;

    public static bool IsSale(Fruit f) => f.Stock > 5;
}
