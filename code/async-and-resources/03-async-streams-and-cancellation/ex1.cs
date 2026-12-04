await foreach (var (n, square) in SquaresAsync(3))
{
    Console.WriteLine($"{n} -> {square}");
}

async IAsyncEnumerable<(int N, int Square)> SquaresAsync(int count)
{
    for (int n = 1; n <= count; n++)
    {
        await Task.Delay(5);
        yield return (n, n * n);
    }
}
