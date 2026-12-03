// 値型は通常 null を持てない。T? にすると「値がない」状態を表せる。
int? score = null;
Console.WriteLine($"score に値があるか: {score.HasValue}");
Console.WriteLine($"表示すると: [{score}]");   // null は空文字列として出る

score = 80;
Console.WriteLine($"score に値があるか: {score.HasValue}");
Console.WriteLine($"Value: {score.Value}");

// 値がないときに Value を読むと例外になる。
int? none = null;
try
{
    Console.WriteLine(none.Value);
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"例外: {e.GetType().Name}");
}

// 値がなければ別の値を使う。
Console.WriteLine($"?? で補う: {none ?? -1}");
Console.WriteLine($"GetValueOrDefault: {none.GetValueOrDefault()}");

// 演算では、どちらかが null なら結果も null。
int? a = 5;
int? b = null;
Console.WriteLine($"5 + null = [{a + b}]");
Console.WriteLine($"5 > null = {a > b}");
