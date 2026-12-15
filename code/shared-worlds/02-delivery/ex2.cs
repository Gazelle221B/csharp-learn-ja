var seen = new Dictionary<string, int> { ["西"] = 0, ["北"] = 0 };
var mail = new[] {
    ("北", 2, "緑"), ("西", 1, "青"), ("北", 1, "白"),
    ("西", 1, "青"), ("西", 4, "黄")
};
foreach (var (to, no, light) in mail)
{
    if (no <= seen[to]) continue;
    seen[to] = no;
    Console.WriteLine($"{to} {no}番 {light}");
}
