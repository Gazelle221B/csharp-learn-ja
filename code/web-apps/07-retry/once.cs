var saved = new Dictionary<string, (int Count, int No)>();
var sends = new[] { ("A", 2), ("A", 2), ("A", 1), ("B", 2) };
foreach (var (key, count) in sends)
{
    if (!saved.ContainsKey(key))
        saved[key] = (count, 21 + saved.Count);

    var order = saved[key];
    string reply = order.Count == count ? $"{order.No}番" : "内容が違います";
    Console.WriteLine($"{key} {reply} 計{saved.Count}件");
}
