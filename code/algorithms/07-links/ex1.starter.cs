var songs = new LinkedList<string>();
var rain = songs.AddLast("雨");
songs.AddLast("雪");
// TODO: 先頭と雨の直後に追加し、最後の曲を外す。
Console.WriteLine(string.Join(" → ", songs));
