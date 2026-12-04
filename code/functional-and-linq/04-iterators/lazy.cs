// イテレーターは、foreach で取り出すまで中身が実行されない(遅延評価)
var seq = Numbers();
Console.WriteLine("Numbers() を呼んだ");

Console.WriteLine("1 回目の foreach");
foreach (var n in seq) Console.WriteLine($"  {n}");

// 取り出すたびに最初から実行し直される
Console.WriteLine("2 回目の foreach");
foreach (var n in seq) Console.WriteLine($"  {n}");

static IEnumerable<int> Numbers()
{
    Console.WriteLine("  [開始]");
    yield return 1;
    yield return 2;
}
