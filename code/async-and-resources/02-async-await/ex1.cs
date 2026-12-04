Console.WriteLine($"3 + 4 = {await AddAfterDelayAsync(3, 4)}");
Console.WriteLine($"10 + 20 = {await AddAfterDelayAsync(10, 20)}");

async Task<int> AddAfterDelayAsync(int a, int b)
{
    await Task.Delay(10);
    return a + b;
}
