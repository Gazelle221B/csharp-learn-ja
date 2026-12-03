using System.Runtime.CompilerServices;

using var cts = new CancellationTokenSource();

try
{
    await foreach (int n in TicksAsync(cts.Token))
    {
        Console.WriteLine(n);
        if (n == 4) cts.Cancel();
    }
}
catch (OperationCanceledException)
{
    Console.WriteLine("キャンセル");
}

async IAsyncEnumerable<int> TicksAsync([EnumeratorCancellation] CancellationToken token)
{
    int i = 1;
    while (true)
    {
        await Task.Delay(5, token);
        yield return i++;
    }
}
