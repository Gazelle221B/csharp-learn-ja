var songs = new LinkedList<string>();
var rain = songs.AddLast("雨");
songs.AddLast("雪");
songs.AddFirst("雲");
songs.AddAfter(rain, "虹");
songs.RemoveLast();
Console.WriteLine(string.Join(" → ", songs));
