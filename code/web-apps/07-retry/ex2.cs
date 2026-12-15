var saved = new Dictionary<(string, string), int>();
var sends = new[] { ("青", "A", 2), ("緑", "A", 1),
    ("青", "A", 3), ("青", "A", 2) };
foreach (var (user, key, n) in sends)
{
    var pair = (user, key);
    if (!saved.ContainsKey(pair)) saved[pair] = n;
    bool same = saved[pair] == n;
    Console.WriteLine($"{(same ? "確認済み" : "内容違い")} {saved.Count}件");
}
