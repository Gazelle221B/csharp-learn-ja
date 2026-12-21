var ovens = new WatchedOvens();   // 窯は 1 つ

// 確かめる側。書き換えない
var inOven = new TaskCompletionSource();   // 食パンを窯に入れた合図
var baked = new TaskCompletionSource();    // 食パンが焼けた合図
Task first = BakeAsync("食パン", () =>
{
    inOven.SetResult();
    return baked.Task;
}, CancellationToken.None);
await inOven.Task;
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

// 窯がふさがっている間に、取りやめる
using var stop = new CancellationTokenSource();
Task second = BakeAsync("メロンパン", () => Task.CompletedTask, stop.Token);
stop.Cancel();
await ReportAsync("メロンパン", second);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

// 窯がふさがっている間に、取りやめずに待たせる
ovens.Watch = new TaskCompletionSource();
Task third = BakeAsync("クロワッサン", () => Task.CompletedTask,
    CancellationToken.None);
await ovens.Watch.Task;   // 空きを調べるまで、食パンを焼き終えない
baked.SetResult();
await ReportAsync("クロワッサン", third);
await ReportAsync("食パン", first);
Console.WriteLine($"空いている窯 {ovens.CurrentCount}");

// 焼いている途中で失敗する
Task fourth = BakeAsync("あんパン", BurnAsync, CancellationToken.None);
await ReportAsync("あんパン", fourth);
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

// 終わるまで待って、結果を知らせる
async Task ReportAsync(string bread, Task baking)
{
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

// 確かめる側が使う窯。SemaphoreSlim(1, 1) と同じ使い方で、
// 空きを待ち始めたことを確かめる側へ知らせる。書き換えない
class WatchedOvens
{
    private readonly SemaphoreSlim seats = new(1, 1);
    public TaskCompletionSource? Watch { get; set; }
    public int CurrentCount => seats.CurrentCount;
    public int Release() => seats.Release();
    public Task WaitAsync() => Tell(seats.WaitAsync());
    public Task WaitAsync(CancellationToken token) => Tell(seats.WaitAsync(token));
    public Task<bool> WaitAsync(int timeout, CancellationToken token) =>
        Tell(seats.WaitAsync(timeout, token));
    public Task<bool> WaitAsync(TimeSpan timeout, CancellationToken token) =>
        Tell(seats.WaitAsync(timeout, token));
    private T Tell<T>(T waiting)
    {
        Watch?.TrySetResult();
        return waiting;
    }
}
