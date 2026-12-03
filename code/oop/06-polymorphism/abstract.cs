Shape[] shapes = [new Rectangle(3, 4), new Circle(1)];

foreach (Shape s in shapes)
{
    Console.WriteLine(s.Describe());
}

// abstract クラスは new できない(下の行はコンパイルエラーになる)
// Shape s2 = new Shape();

abstract class Shape
{
    // 派生クラスに実装を必ず書かせる
    public abstract double Area();

    // 共通の処理は基底クラスに書き、中で abstract メソッドを呼ぶ
    public string Describe() => $"{GetType().Name} の面積は {Area():F2}";
}

class Rectangle(double width, double height) : Shape
{
    public override double Area() => width * height;
}

class Circle(double radius) : Shape
{
    public override double Area() => Math.PI * radius * radius;
}
