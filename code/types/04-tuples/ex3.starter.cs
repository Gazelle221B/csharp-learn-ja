var (x, y, z) = new Point3(1, 2, 3);
Console.WriteLine($"x={x}, y={y}, z={z}");

(x, y, z) = new Point3(30, 10, 20);
Console.WriteLine($"x={x}, y={y}, z={z}");

var (px, _, pz) = new Point3(7, 8, 9);
Console.WriteLine($"px={px}, pz={pz}");

class Point3(int x, int y, int z)
{
    public int X { get; } = x;
    public int Y { get; } = y;
    public int Z { get; } = z;

    // TODO: X, Y, Z を、それぞれ out 引数に代入する
    public void Deconstruct(out int x, out int y, out int z)
    {
        x = 0;
        y = 0;
        z = 0;
    }
}
