Console.WriteLine(Smaller(7, 3));
Console.WriteLine(Smaller(9, 10));
// TODO 2: 型を問わず使えるようにしたら、下の 4 行のコメントを外す。外したあとは書き換えない
// Console.WriteLine(Smaller("pear", "apple"));
// Console.WriteLine(Smaller("fig", "kiwi"));
// Console.WriteLine(Smaller(2.5, 4.5));
// Console.WriteLine(Smaller(new Mark(80), new Mark(65)).Points);   // 自分で作った型

// TODO 1: 比べられる型だけに限定したジェネリックメソッドにする
int Smaller(int a, int b)
{
    return a < b ? a : b;
}

// 点数で比べる型。IComparable<Mark> だけを実装している
class Mark(int points) : IComparable<Mark>
{
    public int Points => points;

    public int CompareTo(Mark? other) => other is null ? 1 : points.CompareTo(other.Points);
}
