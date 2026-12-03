// クラスの変数には「オブジェクトそのもの」ではなく参照が入る
Counter a = new Counter();
Counter b = a;          // 参照をコピーしただけ。オブジェクトは 1 つのまま

b.Count = 10;
Console.WriteLine($"a.Count = {a.Count}");
Console.WriteLine($"同じオブジェクト? {ReferenceEquals(a, b)}");

Counter c = new Counter();
c.Count = 10;
Console.WriteLine($"c は a と同じオブジェクト? {ReferenceEquals(a, c)}");

// 参照先がないことを表す null
Counter? none = null;
Console.WriteLine($"none は null? {none is null}");

class Counter
{
    public int Count;
}
