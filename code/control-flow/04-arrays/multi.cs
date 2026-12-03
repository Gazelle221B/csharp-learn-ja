// 多次元配列(長方形): すべての行の長さが同じ。
int[,] grid = new int[2, 3]
{
    { 1, 2, 3 },
    { 4, 5, 6 },
};
Console.WriteLine($"行数 {grid.GetLength(0)}、列数 {grid.GetLength(1)}");
Console.WriteLine($"grid[1, 2] = {grid[1, 2]}");

for (int r = 0; r < grid.GetLength(0); r++)
{
    for (int c = 0; c < grid.GetLength(1); c++)
    {
        Console.Write($"{grid[r, c]} ");
    }
    Console.WriteLine();
}

// ジャグ配列: 「配列の配列」。行ごとに長さを変えられる。
int[][] jagged = new int[3][];
jagged[0] = new int[] { 1 };
jagged[1] = new int[] { 2, 3 };
jagged[2] = new int[] { 4, 5, 6 };

foreach (int[] row in jagged)
{
    Console.WriteLine($"長さ {row.Length}: {string.Join(", ", row)}");
}
Console.WriteLine($"jagged[2][1] = {jagged[2][1]}");
