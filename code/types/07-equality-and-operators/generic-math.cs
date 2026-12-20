using System.Numerics;

int[] steps = [3200, 4100, 5000];
double[] distances = [1.5, 2.25];
decimal[] weights = [0.50m, 1.20m];

// 同じ Total に、種類の違う数の配列を渡す
Console.WriteLine($"歩数: {Total(steps)} 歩");
Console.WriteLine(FormattableString.Invariant($"距離: {Total(distances):F2} km"));
Console.WriteLine(FormattableString.Invariant($"荷物: {Total(weights):F2} kg"));

// + だけを約束した自作の型も、型を問わないメソッドで足せる
Stamp stamps = AddTwo(new Stamp(3), new Stamp(5));
Console.WriteLine($"スタンプ: {stamps.Count} 個");

T Total<T>(T[] items) where T : INumber<T>
{
    T total = T.Zero;   // その型の 0 から始める
    foreach (T item in items)
    {
        total += item;
    }
    return total;
}

T AddTwo<T>(T a, T b) where T : IAddable<T> => a + b;

interface IAddable<T> where T : IAddable<T>
{
    static abstract T operator +(T a, T b);
}

readonly struct Stamp(int count) : IAddable<Stamp>
{
    public int Count { get; } = count;
    public static Stamp operator +(Stamp a, Stamp b) => new(a.Count + b.Count);
}
