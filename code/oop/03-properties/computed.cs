// 計算プロパティ: 値を保存せず、読むたびに計算する
Circle c = new Circle { Radius = 2 };
Console.WriteLine($"直径 {c.Diameter}");
Console.WriteLine($"円周 {c.Circumference:F2}");

c.Radius = 5;               // 半径を変えると、計算結果も追従する
Console.WriteLine($"直径 {c.Diameter}");

Person p = new Person { First = "太郎", Last = "山田" };
Console.WriteLine(p.FullName);

class Circle
{
    public double Radius { get; set; }

    public double Diameter => Radius * 2;               // get だけのプロパティ
    public double Circumference => 2 * Math.PI * Radius;
}

class Person
{
    public string First { get; set; } = "";
    public string Last { get; set; } = "";

    public string FullName => $"{Last} {First}";
}
