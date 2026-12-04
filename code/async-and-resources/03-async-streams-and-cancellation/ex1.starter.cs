// TODO: SquaresAsync(3) を await foreach で受け取り、"1 -> 1" の形で 1 行ずつ表示する

async IAsyncEnumerable<(int N, int Square)> SquaresAsync(int count)
{
    for (int n = 1; n <= count; n++)
    {
        await Task.Delay(5);
        yield return (n, n * n);
    }
}
