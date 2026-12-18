Console.WriteLine(Smaller(7, 3));
Console.WriteLine(Smaller(9, 10));
Console.WriteLine(Smaller("pear", "apple"));
Console.WriteLine(Smaller("fig", "kiwi"));
Console.WriteLine(Smaller(2.5, 4.5));
Console.WriteLine(Smaller(new Mark(80), new Mark(65)).Points);   // 自分で作った型

T Smaller<T>(T a, T b) where T : IComparable<T>
{
    return a.CompareTo(b) <= 0 ? a : b;
}

// 点数で比べる型。IComparable<Mark> だけを実装している
class Mark(int points) : IComparable<Mark>
{
    public int Points => points;

    public int CompareTo(Mark? other) => other is null ? 1 : points.CompareTo(other.Points);
}
