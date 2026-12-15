var room = (Version: 7, Light: "青", Page: 2, Text: "水の音");
var west = room;
room.Page = 3;
room.Version++;
Console.WriteLine($"西 版{west.Version} {west.Light} {west.Page} {west.Text}");
Console.WriteLine($"今 版{room.Version} {room.Light} {room.Page} {room.Text}");
