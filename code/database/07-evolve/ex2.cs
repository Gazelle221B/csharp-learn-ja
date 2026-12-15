(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var next = brews.Select(b => (b.Id, b.Sec, Ms: b.Sec * 1000)).ToArray();
next[2].Ms = 9000;
var bad = next.Where(b => b.Ms != b.Sec * 1000).ToArray();
foreach (var b in bad) Console.WriteLine($"要確認 {b.Id}");
Console.WriteLine(bad.Length == 0 ? "新版" : "旧版");
