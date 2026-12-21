using System.Linq.Expressions;

// 同じラムダ式を、型の違う 2 つの変数に入れる
Func<int, bool> check = price => price > 100;
Expression<Func<int, bool>> tree = price => price > 100;

Console.WriteLine("Func の変数");
Console.WriteLine($"  150 円: {check(150)}");

// Expression の変数は、呼ぶ代わりに中身を表示できる
Console.WriteLine("Expression の変数");
Console.WriteLine($"  {tree}");
