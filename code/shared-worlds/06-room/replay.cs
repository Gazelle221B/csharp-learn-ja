var east = (Version: 0, Light: "白", Page: 1);
var west = east;
int bells = 0;

void Choose(string seat, int basis, string color)
{
    if (basis != east.Version) return;
    east.Light = color;
    east.Version++;
    bells++;
    Console.WriteLine($"{seat}の希望 → 版{east.Version} {color}");
}

Choose("東", 0, "青");
west = east;
Choose("西", 0, "赤");
Choose("西", west.Version, "赤");
// 西は赤の通知を受け取れない。北はその直後に参加。
var north = east;
int beforeJoin = bells;
Console.WriteLine($"入室時 東{east.Light} 西{west.Light} 北{north.Light}");

var edit = (Basis: east.Version, Next: east.Version + 1, Page: 2);
east.Page = edit.Page;
east.Version = edit.Next;
if (west.Version != edit.Basis) west = east;
else west = (edit.Next, west.Light, edit.Page);
if (north.Version == edit.Basis) north = (edit.Next, north.Light, edit.Page);
Console.WriteLine($"版{east.Version} 一致 {east == west && east == north}");
Console.WriteLine($"北の音 {bells - beforeJoin}回");
