var room = (Version: 0, Light: "白", Page: 1);
var requests = new[] { ("東", 0, "青"), ("西", 0, "赤"), ("西", 1, "赤") };

foreach (var (seat, basis, color) in requests)
{
    if (basis != room.Version)
    {
        Console.WriteLine($"{seat} 読み直し 版{room.Version}");
        continue;
    }
    room.Light = color;
    room.Version++;
    Console.WriteLine($"{seat} 採用 版{room.Version} {room.Light}");
}
