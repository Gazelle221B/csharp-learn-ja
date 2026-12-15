Song? head = null;
Song? tail = null;
foreach (string name in new[] { "昼", "夜" })
{
    var song = new Song(name);
    if (tail == null) head = song;
    else tail.Next = song;
    tail = song;
}
head = new Song("朝") { Next = head };
while (head != null)
{
    Console.WriteLine($"再生 {head.Name}");
    head = head.Next;
    if (head == null) tail = null;
}
Console.WriteLine($"末尾なし {tail == null}");

class Song(string name)
{
    public string Name = name;
    public Song? Next;
}
