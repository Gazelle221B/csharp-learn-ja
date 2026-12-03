// static フィールドは、インスタンスではなくクラスに 1 つだけある
Visitor a = new Visitor("Ann");
Visitor b = new Visitor("Bob");
Visitor c = new Visitor("Cho");

Console.WriteLine($"来場者数: {Visitor.Total}");   // クラス名で参照する
Console.WriteLine($"{a.Name} は {a.Number} 番目");
Console.WriteLine($"{c.Name} は {c.Number} 番目");

class Visitor
{
    public static int Total;          // 全員で共有する

    public string Name;               // インスタンスごとに持つ
    public int Number;

    public Visitor(string name)
    {
        Name = name;
        Total++;
        Number = Total;
    }
}
