using System.Linq.Expressions;

// 部品を 1 つずつ作り、下からつなぐ
ParameterExpression price = Expression.Parameter(typeof(int), "price");
ConstantExpression limit = Expression.Constant(100);
BinaryExpression body = Expression.GreaterThan(price, limit);
var tree = Expression.Lambda<Func<int, bool>>(body, price);

Console.WriteLine(tree);

Func<int, bool> check = tree.Compile();
Console.WriteLine($"150 円: {check(150)}");
Console.WriteLine($"80 円: {check(80)}");
