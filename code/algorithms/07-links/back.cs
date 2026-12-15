var songs = new LinkedList<string>();
var noon = songs.AddLast("昼");
songs.AddFirst("朝");
songs.AddLast("夜");
songs.AddAfter(noon, "夕");
Console.WriteLine(string.Join(" → ", songs));

songs.Remove(noon);
for (var p = songs.Last; p != null; p = p.Previous)
    Console.WriteLine(p.Value);
