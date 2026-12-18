Rectangle r = new Rectangle();
r.Width = 4;
r.Height = 3;
Console.WriteLine($"面積: {r.Area()}");

Rectangle door = new Rectangle();
door.Width = 2;
door.Height = 5;
Console.WriteLine($"面積: {door.Area()}");

r.Width = 6;        // 幅を変えると、次に求める面積も変わる
Console.WriteLine($"面積: {r.Area()}");

class Rectangle
{
    public int Width;
    public int Height;

    public int Area()
    {
        // TODO: 自分の幅と高さから求めた面積を返す
        return 0;
    }
}
