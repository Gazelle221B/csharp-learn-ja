foreach (string method in new[] { "GET", "POST", "PUT" })
{
    Console.WriteLine(Route(method, "/orders"));
}
Console.WriteLine(Route("GET", "/map"));

static string Route(string method, string path)
{
    if (path != "/orders") return "404 宛先なし";
    if (method == "GET") return "一覧を読む";
    if (method == "POST") return "注文を受ける";
    return "405 操作を確認";
}
