var a = new Point2(3, 4);
var b = new Point2(3, 4);
var c = new Point2(4, 3);

Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a == c: {a == c}");
Console.WriteLine($"Equals: {a.Equals(b)}");

var set = new HashSet<Point2> { a, b, c };
Console.WriteLine($"集合の要素数: {set.Count}");

sealed class Point2(int x, int y) : IEquatable<Point2>
{
    public int X { get; } = x;
    public int Y { get; } = y;

    // TODO: X と Y が両方等しければ true を返す
    public bool Equals(Point2? other) => false;

    public override bool Equals(object? obj) => Equals(obj as Point2);

    // TODO: X と Y から HashCode.Combine でハッシュコードを作る
    public override int GetHashCode() => 0;

    // TODO: == と != を、Equals を使って実装する
    public static bool operator ==(Point2? left, Point2? right) => ReferenceEquals(left, right);
    public static bool operator !=(Point2? left, Point2? right) => !ReferenceEquals(left, right);
}
