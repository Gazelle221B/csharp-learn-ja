var ovens = new SemaphoreSlim(1, 1);   // 窯は 1 つ

// 確かめる側。書き換えない
var baked = new TaskCompletionSource();
Task first = BakeAsync("食パン", () => baked.Task, CancellationToken.None);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

// 窯が空くのを待っている間に、取りやめる
using var stop = new CancellationTokenSource();
Task second = BakeAsync("メロンパン", () => Task.CompletedTask, stop.Token);
stop.Cancel();
await ReportAsync("メロンパン", second);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

baked.SetResult();
await ReportAsync("食パン", first);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

// 焼いている途中で失敗する
Task third = BakeAsync("あんパン", BurnAsync, CancellationToken.None);
await ReportAsync("あんパン", third);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

async Task BakeAsync(string bread, Func<Task> bake, CancellationToken token)
{
    await ovens.WaitAsync(token);
    try
    {
        Console.WriteLine($"入れる: {bread}");
        await bake();
    }
    finally
    {
        ovens.Release();
    }
}

async Task BurnAsync()
{
    await Task.Yield();   // 一度戻ってから失敗する
    throw new InvalidOperationException("焦げた");
}

// 1 秒待っても終わらなければ、あきらめて知らせる
async Task ReportAsync(string bread, Task baking)
{
    if (await Task.WhenAny(baking, Task.Delay(1000)) != baking)
    {
        Console.WriteLine($"{bread}: 終わらない");
        return;
    }
    try
    {
        await baking;
        Console.WriteLine($"{bread}: できた");
    }
    catch (OperationCanceledException)
    {
        Console.WriteLine($"{bread}: 取りやめた");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"{bread}: {ex.Message}");
    }
}
