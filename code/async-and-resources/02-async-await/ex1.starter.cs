Console.WriteLine($"3 + 4 = {await AddAfterDelayAsync(3, 4)}");
Console.WriteLine($"10 + 20 = {await AddAfterDelayAsync(10, 20)}");

// TODO: 10 ミリ秒待ってから a + b を返すように書く
async Task<int> AddAfterDelayAsync(int a, int b)
{
    return 0;
}
