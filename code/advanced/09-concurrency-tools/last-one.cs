var register = new SemaphoreSlim(1, 1);   // レジは 1 つ

Console.WriteLine("守らない");
Console.WriteLine($"  {await SellTwiceAsync(false)}");
Console.WriteLine("守る");
Console.WriteLine($"  {await SellTwiceAsync(true)}");

async Task<string> SellTwiceAsync(bool guard)
{
    int stock = 1;                        // 食パンは残り 1 個
    int sold = 0;
    var paidA = new TaskCompletionSource();
    var paidB = new TaskCompletionSource();
    Task a = SellAsync(paidA.Task);
    Task b = SellAsync(paidB.Task);
    paidA.SetResult();
    await a;
    paidB.SetResult();
    await b;
    return $"売った数 {sold}、残り {stock}";

    async Task SellAsync(Task paid)
    {
        if (guard)
        {
            await register.WaitAsync();
        }
        try
        {
            if (stock > 0)
            {
                await paid;               // 支払いを待つ
                stock--;
                sold++;
            }
        }
        finally
        {
            if (guard)
            {
                register.Release();
            }
        }
    }
}
