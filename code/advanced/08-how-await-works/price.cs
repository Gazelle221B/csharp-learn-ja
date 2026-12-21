var prices = new Dictionary<string, int>();      // 値段の控え
var reply = new TaskCompletionSource<int>();     // 問屋の返事

ValueTask<int> first = PriceAsync("チェーン");
Console.WriteLine($"1 回目、すぐ出たか: {first.IsCompleted}");
reply.SetResult(1200);
Console.WriteLine($"{await first} 円");

ValueTask<int> second = PriceAsync("チェーン");
Console.WriteLine($"2 回目、すぐ出たか: {second.IsCompleted}");
Console.WriteLine($"{await second} 円");

// 何度も受け取りたいときは、一度だけ Task に直し、以後は返された Task を使う
Task<int> third = PriceAsync("チェーン").AsTask();
Console.WriteLine($"2 台分 {await third + await third} 円");

async ValueTask<int> PriceAsync(string part)
{
    if (prices.TryGetValue(part, out int known))
    {
        return known;
    }
    int price = await reply.Task;
    prices[part] = price;
    return price;
}
