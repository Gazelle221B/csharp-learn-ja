using System.Linq.Expressions;

Expression<Func<int, bool>> tree = price => price > 100;

// 木から、呼べる処理を作る
Func<int, bool> check = tree.Compile();

Console.WriteLine($"150 円: {check(150)}");
Console.WriteLine($"80 円: {check(80)}");
