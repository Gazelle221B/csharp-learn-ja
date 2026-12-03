var connection = new Connection();
connection.Dispose();
connection.Dispose();
Console.WriteLine("2 回呼んでも安全");

class Connection : IDisposable
{
    // TODO: 「切断」を最初の 1 回だけ表示するようにする(フィールドが 1 つ要る)
    public Connection() => Console.WriteLine("接続");

    public void Dispose()
    {
        Console.WriteLine("切断");
    }
}
