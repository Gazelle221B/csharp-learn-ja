using System.Runtime.CompilerServices;

// 確かめる側(書き換えない)。止める値を変えて 2 回確かめる
await ReadUntilAsync(4);
await ReadUntilAsync(2);

async Task ReadUntilAsync(int stop)
{
    using var cts = new CancellationTokenSource();
    try
    {
        await foreach (int n in TicksAsync(cts.Token))
        {
            Console.WriteLine(n);
            if (n == stop) cts.Cancel();
        }
    }
    catch (OperationCanceledException)
    {
        Console.WriteLine($"{stop} でキャンセル");
    }
}

// 1, 2, 3, ... を終わりなく流すストリーム
async IAsyncEnumerable<int> TicksAsync([EnumeratorCancellation] CancellationToken token)
{
    int i = 1;
    while (true)
    {
        await Task.Delay(5, token);
        yield return i++;
    }
}
