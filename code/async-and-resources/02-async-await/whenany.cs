// WhenAny: 最初に終わった Task が返る。残りの Task は止まらない
Task<string> slow = SlowAsync();
Task<string> ready = Task.FromResult("すでに終わっている方");

Task<string> winner = await Task.WhenAny(slow, ready);
Console.WriteLine($"先に終わった: {await winner}");
Console.WriteLine($"slow は終わっているか: {slow.IsCompleted}");

// 負けた方も、結果が要るなら最後まで await しておく
Console.WriteLine($"slow の結果: {await slow}");

async Task<string> SlowAsync()
{
    await Task.Delay(50);
    return "遅い方";
}
