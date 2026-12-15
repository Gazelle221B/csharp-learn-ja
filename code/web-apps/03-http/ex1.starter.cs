string[] paths = { "/menu?day=sat", "/menu?day=sun", "/help" };
foreach (string path in paths)
{
    var url = new Uri("https://bread.example" + path);
    // TODO: 経路だけを見て、一覧の宛先を判定する
    int status = 0;
    Console.WriteLine($"{url.PathAndQuery} {status}");
}
