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

    // TODO: 列 x、行 y のセルを読み書きするインデクサーを完成させる
    //       配列の位置は y * width + x
    public int this[int x, int y]
    {
        get => 0;
        set { }
    }
}
