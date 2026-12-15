string[] paths = { "/menu?day=sat", "/menu?day=sun", "/help" };
foreach (string path in paths)
{
    var url = new Uri("https://bread.example" + path);
    int status = url.AbsolutePath == "/menu" ? 200 : 404;
    Console.WriteLine($"{url.PathAndQuery} {status}");
}
