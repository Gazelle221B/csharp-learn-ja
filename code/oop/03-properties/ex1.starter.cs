Person p = new Person { First = "花子", Last = "鈴木" };
Console.WriteLine(p.FullName);
p.Last = "田中";
Console.WriteLine(p.FullName);

class Person
{
    public string First { get; set; } = "";
    public string Last { get; set; } = "";

    // TODO: 「姓 名」の形(間は半角スペース 1 つ)の文字列を返す
    //       計算プロパティ FullName を書く
    public string FullName => "";
}
