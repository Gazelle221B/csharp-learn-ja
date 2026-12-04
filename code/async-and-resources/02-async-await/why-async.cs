// 「待ち」の間に次の作業を始められるのが非同期の利点
Console.WriteLine("-- 1 つずつ待つ --");
string a = await FetchAsync("A");
string b = await FetchAsync("B");
Console.WriteLine($"結果: {a}, {b}");

Console.WriteLine("-- 先に両方を始めてからまとめて待つ --");
Task<string> taskA = FetchAsync("A");
Task<string> taskB = FetchAsync("B");
string[] both = await Task.WhenAll(taskA, taskB);
Console.WriteLine($"結果: {both[0]}, {both[1]}");

async Task<string> FetchAsync(string name)
{
    Console.WriteLine($"{name}: 取得開始");
    await Task.Delay(20); // 通信やディスク待ちの代わり
    return $"{name}のデータ";
}
