// 値型(struct)は代入でコピーされ、参照型(class)は同じ実体を指す。
var p1 = new PointValue { X = 1, Y = 2 };
var p2 = p1;          // 値がまるごとコピーされる
p2.X = 100;
Console.WriteLine($"struct: p1.X={p1.X}, p2.X={p2.X}");

var c1 = new PointRef { X = 1, Y = 2 };
var c2 = c1;          // 参照(行き先)だけがコピーされる
c2.X = 100;
Console.WriteLine($"class : c1.X={c1.X}, c2.X={c2.X}");
Console.WriteLine($"同じ実体か: {ReferenceEquals(c1, c2)}");

struct PointValue
{
    public int X;
    public int Y;
}

class PointRef
{
    public int X;
    public int Y;
}
