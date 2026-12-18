// 確かめる側(書き換えない)。届く数を変えて 2 回確かめる
await PrintSquaresAsync(3);
Console.WriteLine("---");
await PrintSquaresAsync(1);

async Task PrintSquaresAsync(int count)
{
    await foreach (var (n, square) in SquaresAsync(count))
    {
        Console.WriteLine($"{n} -> {square}");
    }
}

async IAsyncEnumerable<(int N, int Square)> SquaresAsync(int count)
{
    for (int n = 1; n <= count; n++)
    {
        await Task.Delay(5);
        yield return (n, n * n);
    }
}
