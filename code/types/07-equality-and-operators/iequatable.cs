// 値で等しいクラスの定番の形: IEquatable<T> + Equals + GetHashCode + ==, !=
var a = new Version2(1, 4);
var b = new Version2(1, 4);
var c = new Version2(2, 0);

Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a != c: {a != c}");
Console.WriteLine($"a.Equals(b): {a.Equals(b)}");

var seen = new HashSet<Version2> { a };
Console.WriteLine($"b は集合に含まれる: {seen.Contains(b)}");

var counts = new Dictionary<Version2, int> { [a] = 10 };
Console.WriteLine($"b をキーにして取得: {counts[b]}");

// null との比較でも例外にならないようにしておく。
Version2? none = null;
Console.WriteLine($"a == null: {a == none}");

sealed class Version2(int major, int minor) : IEquatable<Version2>
{
    public int Major { get; } = major;
    public int Minor { get; } = minor;

    public bool Equals(Version2? other) =>
        other is not null && Major == other.Major && Minor == other.Minor;

    public override bool Equals(object? obj) => Equals(obj as Version2);

    public override int GetHashCode() => HashCode.Combine(Major, Minor);

    public static bool operator ==(Version2? left, Version2? right) =>
        left is null ? right is null : left.Equals(right);

    public static bool operator !=(Version2? left, Version2? right) => !(left == right);
}
