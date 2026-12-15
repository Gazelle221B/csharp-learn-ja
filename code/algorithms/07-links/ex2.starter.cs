var songs = new LinkedList<string>(new[] { "春", "休", "休", "秋", "休" });
var p = songs.First;
while (p != null)
{
    // TODO: 次を保存し、「休」を外してから保存した先へ進む。
    p = p.Next; // この行も書き換えます。
}
Console.WriteLine(string.Join(" → ", songs));
Console.WriteLine($"残り {songs.Count}曲");
