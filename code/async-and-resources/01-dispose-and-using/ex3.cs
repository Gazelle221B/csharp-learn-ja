var connection = new Connection();
connection.Dispose();
connection.Dispose();
Console.WriteLine("2 回呼んでも安全");

class Connection : IDisposable
{
    private bool _disposed;

    public Connection() => Console.WriteLine("接続");

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        Console.WriteLine("切断");
    }
}
