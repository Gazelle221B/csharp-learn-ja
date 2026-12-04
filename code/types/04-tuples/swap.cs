// タプルを使うと、一時変数なしで値を入れ替えられる。
int x = 1;
int y = 2;
(x, y) = (y, x);
Console.WriteLine($"x={x}, y={y}");

// 右辺が先にすべて評価されるので、フィボナッチ数列も 1 行で進められる。
int prev = 0;
int current = 1;
for (int i = 0; i < 8; i++)
{
    Console.Write($"{current} ");
    (prev, current) = (current, prev + current);
}
Console.WriteLine();

// foreach の中で、辞書の要素を分解することもできる。
var ages = new Dictionary<string, int> { ["Aki"] = 20, ["Ben"] = 31 };
foreach (var (name, age) in ages)
{
    Console.WriteLine($"{name}: {age}");
}
