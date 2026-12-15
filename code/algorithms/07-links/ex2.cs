var songs = new LinkedList<string>(new[] { "春", "休", "休", "秋", "休" });
var p = songs.First;
while (p != null)
{
    var next = p.Next;
    if (p.Value == "休") songs.Remove(p);
    p = next;
}
Console.WriteLine(string.Join(" → ", songs));
Console.WriteLine($"残り {songs.Count}曲");
