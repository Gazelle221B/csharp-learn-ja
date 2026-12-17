var a = new Point2(3, 4);
var b = new Point2(3, 4);    // 中身が同じ、別のオブジェクト
var c = new Point2(4, 3);    // 数を入れ替えたもの
var d = new Point2(3, 9);    // Y だけ違う
var e = new Point2(8, 4);    // X だけ違う
var f = new Point2(-2, 7);
var g = new Point2(-2, 7);   // f と中身が同じ、別のオブジェクト
Point2? none = null;

Show("a と b", a, b);
Show("a と a", a, a);
Show("f と g", f, g);
Show("a と c", a, c);
Show("a と d", a, d);
Show("a と e", a, e);
Show("a と f", a, f);

var set = new HashSet<Point2> { a, b, c, d, e, f, g };
Console.WriteLine($"集合の要素数: {set.Count}");

Console.WriteLine($"null どうし: == {none == null}, != {none != null}");
Console.WriteLine($"a と null: == {a == null}, != {a != null}, Equals {a.Equals(null)}");
Console.WriteLine($"null と a: == {null == a}, != {null != a}");

void Show(string name, Point2 l, Point2 r)
{
    object lo = l;   // object 型の変数に入れると、
    object ro = r;   // Equals(object? obj) のほうが呼ばれる
    Console.WriteLine($"{name}: == {l == r}, {r == l} / != {l != r}, {r != l}");
    Console.WriteLine($"  Equals {l.Equals(r)}, {r.Equals(l)} / object {l.Equals(ro)}, {r.Equals(lo)}");
}

sealed class Point2(int x, int y) : IEquatable<Point2>
{
    public int X { get; } = x;
    public int Y { get; } = y;

    // TODO 1: other が null でなく、X と Y が両方等しければ true を返す
    public bool Equals(Point2? other) => ReferenceEquals(this, other);

    public override bool Equals(object? obj) => Equals(obj as Point2);

    // TODO 2: X と Y からハッシュコードを作る(今は、同じ中身でもそろわない)
    public override int GetHashCode() => base.GetHashCode();

    // TODO 3: == を Equals を使って書き、!= はその逆にする
    public static bool operator ==(Point2? left, Point2? right) =>
        ReferenceEquals(left, right);

    public static bool operator !=(Point2? left, Point2? right) =>
        !ReferenceEquals(left, right);
}
