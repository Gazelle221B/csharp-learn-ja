var east = (Version: 3, Light: "赤", Page: 2);
var views = new[] { (2, "赤", 1), (1, "青", 1), (3, "赤", 2) };
foreach (var (version, color, page) in views)
{
    var view = (version, color, page);
    string method = "そのまま";
    // TODO: 版2は「差分」、版1は「全体」。view と method を更新する
    Console.WriteLine($"版{version}から {method} 一致 {view == east}");
}
