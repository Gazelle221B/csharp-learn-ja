Show(new Grid(3, 2), 3, 2);
Show(new Grid(2, 3), 2, 3);

void Show(Grid grid, int width, int height)
{
    for (int y = 0; y < height; y++)
    {
        for (int x = 0; x < width; x++)
        {
            grid[x, y] = (y + 1) * 10 + x;
        }
    }
    grid[1, 1] += 5;   // 読んで、足して、書き戻す

    Console.WriteLine($"幅 {width}、高さ {height}");
    for (int y = 0; y < height; y++)
    {
        var line = new List<int>();
        for (int x = 0; x < width; x++)
        {
            line.Add(grid[x, y]);
        }
        Console.WriteLine(string.Join(" ", line));
    }
}

class Grid(int width, int height)
{
    private readonly int[] _cells = new int[width * height];

    // TODO: 列 x、行 y のセルを読み書きするインデクサーを完成させる
    //       配列の位置は y * 幅 + x
    public int this[int x, int y]
    {
        get => 0;
        set { }
    }
}
