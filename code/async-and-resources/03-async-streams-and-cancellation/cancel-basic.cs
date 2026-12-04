// 協調的キャンセル: 作業側が自分で token を見て止まる
using var cts = new CancellationTokenSource();

try
{
    await WorkAsync(cts.Token, step =>
    {
        if (step == 3) cts.Cancel(); // 3 歩目でキャンセルを依頼する
    });
}
catch (OperationCanceledException)
{
    Console.WriteLine("キャンセルされた");
}

Console.WriteLine($"IsCancellationRequested: {cts.IsCancellationRequested}");

async Task WorkAsync(CancellationToken token, Action<int> onStep)
{
    for (int i = 1; i <= 5; i++)
    {
        token.ThrowIfCancellationRequested(); // 区切りごとに確認する
        Console.WriteLine($"ステップ {i}");
        onStep(i);
        await Task.Delay(10);
    }
    Console.WriteLine("最後まで終わった");
}
