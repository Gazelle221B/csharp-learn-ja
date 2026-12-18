// 確かめる側(書き換えない)。中止を頼む場所を変えて確かめる
Console.WriteLine(await PackUntilAsync(5, 2));   // 2 箱目を詰めたところで頼む
Console.WriteLine(await PackUntilAsync(5, 4));   // 4 箱目を詰めたところで頼む
Console.WriteLine(await PackUntilAsync(5, 5));   // 最後の箱を詰めたあとで頼んでも、もう詰め終えている

// 始める前から中止を頼んであれば、1 箱も詰めない
using var early = new CancellationTokenSource();
early.Cancel();
Console.WriteLine(await PackAsync(3, early.Token, n => { }));

// 中止を頼まない場合は、最後まで詰める
using var calm = new CancellationTokenSource();
Console.WriteLine(await PackAsync(3, calm.Token, n => { }));

// stopAt 箱目を詰めたところで、中止を頼む
async Task<string> PackUntilAsync(int boxes, int stopAt)
{
    using var cts = new CancellationTokenSource();
    return await PackAsync(boxes, cts.Token, n =>
    {
        if (n == stopAt) cts.Cancel();
    });
}

// boxes 箱を順に詰める。1 箱詰めるたびに onPacked を呼ぶ
async Task<string> PackAsync(int boxes, CancellationToken token, Action<int> onPacked)
{
    for (int i = 1; i <= boxes; i++)
    {
        // TODO: 詰める前に token を調べる。中止を頼まれていたら、
        //       例外は投げずに「2 箱で中止」の形で、詰め終えた数を返す
        Console.WriteLine($"{i} 箱目を詰めた");
        onPacked(i);
        await Task.Delay(5);
    }
    return $"{boxes} 箱すべて詰めた";
}
