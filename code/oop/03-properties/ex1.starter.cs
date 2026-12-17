Person p = new Person { First = "花子", Last = "鈴木" };
Console.WriteLine(p.FullName);
p.Last = "田中";
Console.WriteLine(p.FullName);

Person q = new Person { First = "次郎", Last = "林" };
Console.WriteLine(q.FullName);
q.First = "三郎";
Console.WriteLine(q.FullName);

class Person
{
    public string First { get; set; } = "";
    public string Last { get; set; } = "";

    // TODO: 「姓 名」の形(間は半角スペース 1 つ)で返す
    public string FullName => "";
}
