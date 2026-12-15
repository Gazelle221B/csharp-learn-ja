var head = new Song("朝");
head.Next = new Song("夜");
var extra = new Song("昼");
extra.Next = head.Next;
head.Next = extra;

for (Song? p = head; p != null; p = p.Next)
    Console.WriteLine(p.Name);

class Song(string name)
{
    public string Name = name;
    public Song? Next;
}
