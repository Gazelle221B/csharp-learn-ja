var grid = new Grid(3, 2);
grid[0, 0] = 1;
grid[1, 1] = 5;
grid[2, 1] = 9;
grid[1, 1] += 10;

Console.WriteLine(grid[0, 0]);
Console.WriteLine(grid[1, 1]);
Console.WriteLine(grid[2, 1]);
Console.WriteLine(grid[2, 0]);

class Grid(int width, int height)
{
    private readonly int[] _cells = new int[width * height];
    private readonly int _width = width;

    public int this[int x, int y]
    {
        get => _cells[y * _width + x];
        set => _cells[y * _width + x] = value;
    }
}
