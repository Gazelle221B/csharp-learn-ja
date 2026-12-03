await foreach (int value in EvensAsync(6))
{
    Console.WriteLine($"偶数: {value}");
}

async IAsyncEnumerable<int> EvensAsync(int max)
{
    for (int n = 2; n <= max; n += 2)
    {
        await Task.Delay(5);
        yield return n;
    }
}
