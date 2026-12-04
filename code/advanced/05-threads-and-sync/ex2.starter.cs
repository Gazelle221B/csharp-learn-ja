using System.Collections.Concurrent;

var counts = new ConcurrentDictionary<string, int>();
Task first = Task.Run(() =>
{
    // TODO: 「茶」の件数を、未登録なら 1、登録済みなら 1 増やします。
});
Task second = Task.Run(() =>
{
    // TODO: こちらからも「茶」の件数を同じ方法で更新します。
});
await Task.WhenAll(first, second);
counts.TryGetValue("茶", out int total);
Console.WriteLine($"茶 {total} 件");
