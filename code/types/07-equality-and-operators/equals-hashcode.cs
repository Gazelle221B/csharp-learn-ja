// Equals だけ上書きして GetHashCode を忘れると、コレクションが正しく動かない。
var set1 = new HashSet<BadKey> { new BadKey(1) };
Console.WriteLine($"Equals は true: {new BadKey(1).Equals(new BadKey(1))}");
Console.WriteLine($"BadKey の HashSet に含まれる: {set1.Contains(new BadKey(1))}");

// 両方そろえると、期待どおり動く。
var set2 = new HashSet<GoodKey> { new GoodKey(1) };
Console.WriteLine($"GoodKey の HashSet に含まれる: {set2.Contains(new GoodKey(1))}");

// 同じ値なら同じハッシュコードになる(逆は保証されない)。
Console.WriteLine($"ハッシュが同じ: {new GoodKey(7).GetHashCode() == new GoodKey(7).GetHashCode()}");

class BadKey(int id)
{
    public int Id { get; } = id;

    public override bool Equals(object? obj) => obj is BadKey other && other.Id == Id;
    // GetHashCode を上書きしていない(警告 CS0659 が出る)
}

class GoodKey(int id)
{
    public int Id { get; } = id;

    public override bool Equals(object? obj) => obj is GoodKey other && other.Id == Id;
    public override int GetHashCode() => Id.GetHashCode();
}
