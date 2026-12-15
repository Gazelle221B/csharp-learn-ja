string owner = "西";
int version = 7;
var writes = new[] {
    ("東", 8, "白"), ("西", 9, "赤"), ("西", 8, "緑"), ("西", 9, "黄")
};
foreach (var (from, next, light) in writes)
{
    // TODO: 担当と次の版を両方確かめ、採用したときだけ版を進める
    Console.WriteLine($"版{version} {light}");
}
