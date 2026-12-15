var east = (Version: 3, Light: "赤", Page: 2);
var views = new[] { (2, "赤", 1), (1, "青", 1), (3, "赤", 2) };
foreach (var (version, color, page) in views)
{
    var view = (version, color, page);
    string method = "そのまま";
    if (version == 2)
    {
        view = (3, color, 2);
        method = "差分";
    }
    else if (version < 2)
    {
        view = east;
        method = "全体";
    }
    Console.WriteLine($"版{version}から {method} 一致 {view == east}");
}
