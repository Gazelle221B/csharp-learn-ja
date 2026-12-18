// 確かめる側(書き換えない)。2 箱目を詰めたところで、中止を頼む
using var cts = new CancellationTokenSource();
Console.WriteLine(await PackAsync(5, cts.Token, n =>
{
    if (n == 2) cts.Cancel();
}));

// 中止を頼まない場合は、最後まで詰める
using var calm = new CancellationTokenSource();
Console.WriteLine(await PackAsync(3, calm.Token, n => { }));

// boxes 箱を順に詰める。1 箱詰めるたびに onPacked を呼ぶ
async Task<string> PackAsync(int boxes, CancellationToken token, Action<int> onPacked)
{
    for (int i = 1; i <= boxes; i++)
    {
        if (token.IsCancellationRequested) return $"{i - 1} 箱で中止";
        Console.WriteLine($"{i} 箱目を詰めた");
        onPacked(i);
        await Task.Delay(5);
    }
    return $"{boxes} 箱すべて詰めた";
}
