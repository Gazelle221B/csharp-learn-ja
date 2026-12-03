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

    public bool Equals(Point2? other) =>
        other is not null && X == other.X && Y == other.Y;

    public override bool Equals(object? obj) => Equals(obj as Point2);

    public override int GetHashCode() => HashCode.Combine(X, Y);

    public static bool operator ==(Point2? left, Point2? right) =>
        left is null ? right is null : left.Equals(right);

    public static bool operator !=(Point2? left, Point2? right) => !(left == right);
}
