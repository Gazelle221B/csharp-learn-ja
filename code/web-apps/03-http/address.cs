var url = new Uri("https://bread.example/menu?day=sat#list");
Console.WriteLine(url.Scheme);
Console.WriteLine(url.Host);
Console.WriteLine(url.AbsolutePath);
Console.WriteLine(url.Query);
Console.WriteLine($"GET {url.PathAndQuery}");
