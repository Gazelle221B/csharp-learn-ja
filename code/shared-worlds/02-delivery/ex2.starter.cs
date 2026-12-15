var seen = new Dictionary<string, int> { ["西"] = 0, ["北"] = 0 };
var mail = new[] {
    ("北", 2, "緑"), ("西", 1, "青"), ("北", 1, "白"),
    ("西", 1, "青"), ("西", 4, "黄")
};
foreach (var (to, no, light) in mail)
{
    // TODO: この宛先で古い便と重複を飛ばし、採用した番号を記録する
    Console.WriteLine($"{to} {no}番 {light}");
}
