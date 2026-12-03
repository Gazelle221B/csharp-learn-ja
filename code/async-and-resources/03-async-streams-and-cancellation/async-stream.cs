// await foreach は「1 件届くたびに」ループ本体を実行する
await foreach (int n in CountdownAsync(3))
{
    Console.WriteLine($"  受信: {n}");
}
Console.WriteLine("終了");

async IAsyncEnumerable<int> CountdownAsync(int from)
{
    for (int i = from; i >= 1; i--)
    {
        await Task.Delay(10); // 次の値が届くまでの待ち
        Console.WriteLine($"生成: {i}");
        yield return i;
    }
}
