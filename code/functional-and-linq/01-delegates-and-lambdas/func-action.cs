// 関数を「値」として変数に入れる。Func は戻り値あり、Action は戻り値なし
Func<int, int> square = x => x * x;
Func<int, int, int> add = (a, b) => a + b;
Action<string> greet = name => Console.WriteLine($"こんにちは、{name}さん");

Console.WriteLine(square(5));
Console.WriteLine(add(2, 3));
greet("太郎");

// 変数なので、あとから別の関数に差し替えられる
square = x => x * x * x;
Console.WriteLine(square(5));

// 自分でデリゲート型に名前を付けることもできる(型の定義は末尾に置く)
Operation op = Math.Max;
Console.WriteLine(op(7, 4));

delegate int Operation(int a, int b);
