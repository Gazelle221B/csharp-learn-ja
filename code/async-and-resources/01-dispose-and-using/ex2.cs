using var a = new Tray("A");
using var b = new Tray("B");
using var c = new Tray("C");
Console.WriteLine("処理");

class Tray : IDisposable
{
    private readonly string _name;

    public Tray(string name)
    {
        _name = name;
        Console.WriteLine($"{_name} 取得");
    }

    public void Dispose() => Console.WriteLine($"{_name} 解放");
}
