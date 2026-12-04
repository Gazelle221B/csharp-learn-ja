// static メソッドからは、インスタンスメンバーを直接使えない
Dice d1 = new Dice(6);
Dice d2 = new Dice(20);

Console.WriteLine(d1.Describe());
Console.WriteLine(d2.Describe());
Console.WriteLine(Dice.Compare(d1, d2));

class Dice
{
    public int Sides;

    public Dice(int sides)
    {
        Sides = sides;
    }

    // インスタンスメソッド: this(自分自身)を使える
    public string Describe()
    {
        return $"{Sides} 面ダイス";
    }

    // static メソッド: 自分自身がないので、必要な物は引数で受け取る
    public static string Compare(Dice x, Dice y)
    {
        if (x.Sides == y.Sides) return "同じ大きさ";
        return x.Sides > y.Sides ? "左が大きい" : "右が大きい";
    }
}
