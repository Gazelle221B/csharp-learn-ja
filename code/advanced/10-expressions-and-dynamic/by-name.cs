using System.Linq.Expressions;

Fruit[] shelf = [new("柿", 120, 3), new("桃", 300, 0)];
Show("Price");
Show("Stock");
Show("price");
Show("Prise");

// 実行中に受け取った名前で、読み出す項目を選ぶ
void Show(string name)
{
    var f = Expression.Parameter(typeof(Fruit), "f");
    try
    {
        MemberExpression item = Expression.Property(f, name);
        var tree = Expression.Lambda<Func<Fruit, int>>(item, f);
        Func<Fruit, int> read = tree.Compile();
        Console.WriteLine($"{name}: {tree}");
        Console.WriteLine("  " + string.Join(",", shelf.Select(read)));
    }
    catch (ArgumentException)
    {
        Console.WriteLine($"{name}: 見つからない");
    }
}

record Fruit(string Name, int Price, int Stock);
