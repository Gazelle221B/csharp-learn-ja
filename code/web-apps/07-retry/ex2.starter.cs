var saved = new Dictionary<(string, string), int>();
var sends = new[] { ("青", "A", 2), ("緑", "A", 1),
    ("青", "A", 3), ("青", "A", 2) };
foreach (var (user, key, n) in sends)
{
    // TODO: 利用者と目印の組で記録し、元の個数と比べる
    bool same = false;
    Console.WriteLine($"{(same ? "確認済み" : "内容違い")} {saved.Count}件");
}
