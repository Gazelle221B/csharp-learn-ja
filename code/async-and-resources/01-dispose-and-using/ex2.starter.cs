var a = new Tray("A");
var b = new Tray("B");
var c = new Tray("C");
// TODO: 上の 3 行を using 宣言(using var)に書き換える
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
