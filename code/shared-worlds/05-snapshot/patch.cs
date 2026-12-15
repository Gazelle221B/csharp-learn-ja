var latest = (Version: 8, Light: "青", Page: 3);
foreach (int start in new[] { 7, 6 })
{
    var view = (Version: start, Light: start == 7 ? "青" : "白", Page: 2);
    var edit = (Basis: 7, Next: 8, Page: 3);
    if (view.Version == edit.Basis)
    {
        view.Page = edit.Page;
        view.Version = edit.Next;
    }
    else
        view = latest;
    Console.WriteLine($"版{start}から → 版{view.Version} {view.Light} {view.Page}");
}
