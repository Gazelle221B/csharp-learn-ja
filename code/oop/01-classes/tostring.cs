// ToString を上書きすると、文字列にしたときの見た目を決められる
Point p = new Point();
p.X = 3;
p.Y = -2;

Console.WriteLine(p);              // ToString が自動で呼ばれる
Console.WriteLine($"座標は {p} です");

Plain q = new Plain();
q.Value = 1;
Console.WriteLine(q);              // 上書きしないと型名が出る

class Point
{
    public int X;
    public int Y;

    public override string ToString()
    {
        return $"({X}, {Y})";
    }
}

class Plain
{
    public int Value;
}
