// 演算子のオーバーロード: 自分の型に + や * などの意味を与える。
var a = new Vec(1, 2);
var b = new Vec(3, 5);

Console.WriteLine(a + b);
Console.WriteLine(b - a);
Console.WriteLine(a * 3);
Console.WriteLine(3 * a);
Console.WriteLine(-a);
Console.WriteLine(a == new Vec(1, 2));

// 型変換演算子: タプルから暗黙に、Vec から double(長さ)へは明示的に。
Vec fromTuple = (4, 3);
Console.WriteLine(fromTuple);
Console.WriteLine($"長さ: {(double)fromTuple}");

readonly record struct Vec(int X, int Y)
{
    public static Vec operator +(Vec l, Vec r) => new(l.X + r.X, l.Y + r.Y);
    public static Vec operator -(Vec l, Vec r) => new(l.X - r.X, l.Y - r.Y);
    public static Vec operator *(Vec v, int k) => new(v.X * k, v.Y * k);
    public static Vec operator *(int k, Vec v) => v * k;
    public static Vec operator -(Vec v) => new(-v.X, -v.Y);

    public static implicit operator Vec((int X, int Y) t) => new(t.X, t.Y);
    public static explicit operator double(Vec v) => Math.Sqrt(v.X * v.X + v.Y * v.Y);
}
