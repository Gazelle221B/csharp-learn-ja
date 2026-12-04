var point = new Point3(1, 2, 3);
var (x, y, z) = point;
Console.WriteLine($"x={x}, y={y}, z={z}");

var (px, py, _) = new Point3(10, 20, 30);
Console.WriteLine($"px={px}, py={py}");

class Point3(int x, int y, int z)
{
    public int X { get; } = x;
    public int Y { get; } = y;
    public int Z { get; } = z;

    // TODO: X, Y, Z を out 引数に代入して返すようにする
    public void Deconstruct(out int x, out int y, out int z)
    {
        x = 0;
        y = 0;
        z = 0;
    }
}
