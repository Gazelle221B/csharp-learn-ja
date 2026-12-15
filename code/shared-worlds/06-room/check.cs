var expected = (Version: 3, Light: "赤", Page: 2);
var views = new[] {
    (3, "赤", 2), (3, "青", 2), (2, "赤", 2), (3, "赤", 1)
};
foreach (var view in views)
{
    var (version, color, page) = view;
    string result = view == expected ? "一致" : "要確認";
    Console.WriteLine($"版{version} {color} 解説{page} → {result}");
}
