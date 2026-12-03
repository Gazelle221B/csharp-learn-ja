Person p = new Person { First = "花子", Last = "鈴木" };
Console.WriteLine(p.FullName);
p.Last = "田中";
Console.WriteLine(p.FullName);

class Person
{
    public string First { get; set; } = "";
    public string Last { get; set; } = "";

    public string FullName => $"{Last} {First}";
}
