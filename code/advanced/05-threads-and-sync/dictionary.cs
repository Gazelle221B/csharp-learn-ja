using System.Collections.Concurrent;

var counts = new ConcurrentDictionary<string, int>();
Task first = Task.Run(() => counts.AddOrUpdate("本", 1, (key, old) => old + 1));
Task second = Task.Run(() => counts.AddOrUpdate("本", 1, (key, old) => old + 1));
await Task.WhenAll(first, second);
Console.WriteLine($"本 {counts["本"]} 冊");
