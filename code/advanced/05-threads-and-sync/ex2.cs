using System.Collections.Concurrent;

var counts = new ConcurrentDictionary<string, int>();
Task first = Task.Run(() =>
{
    counts.AddOrUpdate("茶", 1, (key, old) => old + 1);
});
Task second = Task.Run(() =>
{
    counts.AddOrUpdate("茶", 1, (key, old) => old + 1);
});
await Task.WhenAll(first, second);
counts.TryGetValue("茶", out int total);
Console.WriteLine($"茶 {total} 件");
