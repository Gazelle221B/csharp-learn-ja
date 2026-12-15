var seen = new Dictionary<string, int> { ["西"] = 0, ["北"] = 0 };
var mail = new[] {
    ("西", 1, "白"), ("西", 3, "青"), ("北", 1, "白"),
    ("西", 2, "赤"), ("北", 2, "赤"), ("北", 2, "赤")
};

foreach (var (to, no, light) in mail)
{
    if (no <= seen[to]) continue;
    seen[to] = no;
    Console.WriteLine($"{to} {no}番 {light}");
}
