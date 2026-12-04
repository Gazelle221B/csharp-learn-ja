// 終わらない非同期ストリームを、token で止める
using var cts = new CancellationTokenSource();

try
{
    await foreach (int n in TicksAsync().WithCancellation(cts.Token))
    {
        Console.WriteLine($"受信: {n}");
        if (n == 3) cts.Cancel();
    }
}
catch (OperationCanceledException)
{
    Console.WriteLine("ストリームを止めた");
}

// [EnumeratorCancellation] を付けると、WithCancellation の token が引数に届く
async IAsyncEnumerable<int> TicksAsync(
    [System.Runtime.CompilerServices.EnumeratorCancellation]
    CancellationToken token = default)
{
    int i = 1;
    while (true)
    {
        await Task.Delay(10, token);
        yield return i++;
    }
}
