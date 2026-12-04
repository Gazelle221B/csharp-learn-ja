Rectangle r = new Rectangle();
r.Width = 4;
r.Height = 3;
Console.WriteLine($"面積: {r.Area()}");

class Rectangle
{
    public int Width;
    public int Height;

    public int Area()
    {
        return Width * Height;
    }
}
