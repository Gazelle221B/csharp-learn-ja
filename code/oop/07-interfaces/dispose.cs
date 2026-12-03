// using を付けると、ブロックの終わりで Dispose が自動的に呼ばれる
using (Resource r = new("A"))
{
    Console.WriteLine("A を使用中");
}

using Resource b = new("B");
Console.WriteLine("B を使用中");
Console.WriteLine("main の終わり");

class Resource : IDisposable
{
    private readonly string _name;

    public Resource(string name)
    {
        _name = name;
        Console.WriteLine($"{_name} を開く");
    }

    public void Dispose() => Console.WriteLine($"{_name} を閉じる");
}
