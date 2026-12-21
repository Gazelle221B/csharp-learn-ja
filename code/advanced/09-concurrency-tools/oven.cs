var ovens = new SemaphoreSlim(2, 2);      // 窯は 2 つ

var bakedA = new TaskCompletionSource();  // 焼き上がりの合図
var bakedB = new TaskCompletionSource();
Task a = BakeAsync("食パン", bakedA.Task);
Task b = BakeAsync("メロンパン", bakedB.Task);
Task c = BakeAsync("クロワッサン", Task.CompletedTask);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

bakedA.SetResult();
await a;
await c;
bakedB.SetResult();
await b;
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

async Task BakeAsync(string bread, Task baked)
{
    await ovens.WaitAsync();              // 空くまで待つ
    try
    {
        Console.WriteLine($"入れる: {bread}");
        await baked;
        Console.WriteLine($"出す: {bread}");
    }
    finally
    {
        ovens.Release();                  // 失敗しても窯を空ける
    }
}
