var a = new Point2(3, 4);
var b = new Point2(3, 4);   // 中身が同じ、別のオブジェクト
var c = new Point2(4, 3);   // 数を入れ替えたもの
var d = new Point2(3, 9);   // Y だけ違う
var e = new Point2(8, 4);   // X だけ違う
Point2? none = null;

Console.WriteLine($"b と同じ: {a == b}, 違う: {a != b}");
Console.WriteLine($"c と同じ: {a == c}, 違う: {a != c}");
Console.WriteLine($"d と同じ: {a == d}, 違う: {a != d}");
Console.WriteLine($"e と同じ: {a == e}, 違う: {a != e}");
Console.WriteLine($"null どうし: {none == null}, 違う: {none != null}");
Console.WriteLine($"Equals: {a.Equals(b)}, {a.Equals(d)}");

var set = new HashSet<Point2> { a, b, c, d, e };
Console.WriteLine($"集合の要素数: {set.Count}");

Console.WriteLine($"null と同じ: {a.Equals(null)}, {a == null}, {null == a}");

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
