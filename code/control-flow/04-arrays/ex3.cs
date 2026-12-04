int[][] sales =
[
    [120, 80, 100],
    [90, 150],
    [60, 70, 80, 90],
];

int total = 0;
for (int i = 0; i < sales.Length; i++)
{
    int rowSum = 0;
    foreach (int v in sales[i])
    {
        rowSum += v;
    }
    Console.WriteLine($"店舗 {i + 1}: {rowSum}");
    total += rowSum;
}

Console.WriteLine($"合計: {total}");
