int[] numbers = [10, 20, 30];

// foreach は、内部では次のような GetEnumerator / MoveNext / Current の呼び出しになる
Console.WriteLine("-- foreach --");
foreach (var n in numbers)
{
    Console.WriteLine(n);
}

Console.WriteLine("-- 手書き --");
IEnumerator<int> e = ((IEnumerable<int>)numbers).GetEnumerator();
while (e.MoveNext())
{
    Console.WriteLine(e.Current);
}
