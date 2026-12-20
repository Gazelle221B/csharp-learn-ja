var prices = new Dictionary<string, int>();      // 値段の控え
var reply = new TaskCompletionSource<int>();     // チェーンの返事
bool closed = true;                              // 問屋は休みか
var asked = new TaskCompletionSource();          // 問屋へ尋ねた合図

// 確かめる側。書き換えない
ValueTask<int> chain = PriceAsync("チェーン");
await asked.Task;   // 問屋へ尋ねてから、すぐ出たかを見る
Console.WriteLine($"すぐ出たか: {chain.IsCompleted}");
reply.SetResult(1200);
Console.WriteLine($"{await chain} 円");
chain = PriceAsync("チェーン");
Console.WriteLine($"すぐ出たか: {chain.IsCompleted}");
Console.WriteLine($"{await chain} 円");

Console.WriteLine($"{await PriceAsync("おまけのシール")} 円");
Console.WriteLine($"{await PriceAsync("おまけのシール")} 円");

try
{
    Console.WriteLine($"{await PriceAsync("ペダル")} 円");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine(ex.Message);
}
closed = false;
Console.WriteLine($"{await PriceAsync("ペダル")} 円");

async ValueTask<int> PriceAsync(string part)
{
    if (prices.TryGetValue(part, out int known))
    {
        return known;
    }
    int price = await AskAsync(part);
    prices[part] = price;
    return price;
}

// 問屋に尋ねる。書き換えない
async Task<int> AskAsync(string part)
{
    Console.WriteLine($"問屋へ: {part}");
    asked.TrySetResult();   // 2 回目からは何もしない
    if (part == "チェーン")
    {
        return await reply.Task;
    }
    if (part == "ペダル" && closed)
    {
        throw new InvalidOperationException("問屋は休み");
    }
    return part == "ペダル" ? 900 : 0;
}
