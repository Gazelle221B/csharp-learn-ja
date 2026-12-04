using System.Runtime.CompilerServices;

using var cts = new CancellationTokenSource();

try
{
    // TODO: TicksAsync(cts.Token) を await foreach で受け取って値を表示し、
    //       値が 4 になったら cts.Cancel() を呼ぶ
}
catch (OperationCanceledException)
{
    Console.WriteLine("キャンセル");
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
