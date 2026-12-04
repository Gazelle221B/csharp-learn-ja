// record struct は、値型版の record。
var p1 = new Point(1, 2);
var p2 = new Point(1, 2);
Console.WriteLine($"p1 == p2: {p1 == p2}");
Console.WriteLine(p1);

// 位置指定の record struct のプロパティは、既定では変更できる。
p1.X = 10;
Console.WriteLine(p1);

// readonly record struct にすると、変更できない値になる。
var money = new Money(500, "JPY");
var more = money with { Amount = 800 };
Console.WriteLine($"{money} -> {more}");

// record は本体を書いて、メソッドやプロパティも足せる。
var rect = new Rectangle(3, 4);
Console.WriteLine($"面積 {rect.Area}");

record struct Point(int X, int Y);

readonly record struct Money(decimal Amount, string Currency);

record Rectangle(int Width, int Height)
{
    public int Area => Width * Height;
}
