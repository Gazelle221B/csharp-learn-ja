// CancelAfter でタイムアウトを作る。終わらない待ちも token で止められる
using var cts = new CancellationTokenSource();
cts.CancelAfter(TimeSpan.FromMilliseconds(30));

try
{
    // Timeout.Infinite は「token が取り消されるまで待つ」という意味
    await Task.Delay(Timeout.Infinite, cts.Token);
}
catch (OperationCanceledException ex)
{
    Console.WriteLine($"タイムアウト: {ex.GetType().Name}");
    Console.WriteLine($"token が取り消されたか: {cts.Token.IsCancellationRequested}");
}

// 取り消し済みの token で始めると、待たずにすぐ例外になる
Task<int> work = ComputeAsync(cts.Token);
Console.WriteLine($"Task の状態: {work.Status}");

async Task<int> ComputeAsync(CancellationToken token)
{
    token.ThrowIfCancellationRequested();
    await Task.Delay(10, token);
    return 1;
}
