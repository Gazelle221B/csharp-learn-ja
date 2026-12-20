// 1 回目。部品は棚にあるので、もう終わっている Task を渡す
Task first = FitAsync(Task.FromResult("ベル"));
Console.WriteLine($"戻ってきた。終わったか: {first.IsCompleted}");
await first;

// 2 回目。部品はまだ届いていない
var parts = new TaskCompletionSource<string>();
Task second = FitAsync(parts.Task);
Console.WriteLine($"戻ってきた。終わったか: {second.IsCompleted}");
parts.SetResult("ライト");
await second;

async Task FitAsync(Task<string> delivery)
{
    Console.WriteLine("部品を頼んだ");
    string part = await delivery;
    Console.WriteLine($"{part}を付けた");
}
