Task<int> t1 = SquareAsync(1);
Task<int> t2 = SquareAsync(2);
Task<int> t3 = SquareAsync(3);

int[] results = await Task.WhenAll(t1, t2, t3);

Console.WriteLine(string.Join(",", results));
Console.WriteLine($"合計 {results.Sum()}");

async Task<int> SquareAsync(int n)
{
    await Task.Delay(10);
    return n * n;
}
