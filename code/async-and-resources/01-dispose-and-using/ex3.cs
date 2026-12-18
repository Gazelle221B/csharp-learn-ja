// 確かめる側(書き換えない)。A は 3 回、B は手動と using の 2 回、Dispose を呼ぶ
var first = new Connection("A");
first.Dispose();
first.Dispose();
first.Dispose();
using (var second = new Connection("B"))
{
    second.Dispose();
}
Console.WriteLine("何度呼んでも安全");

class Connection : IDisposable
{
    private readonly string _name;
    private bool _disposed;

    public Connection(string name)
    {
        _name = name;
        Console.WriteLine($"{_name} 接続");
    }

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        Console.WriteLine($"{_name} 切断");
    }
}
