using (var door = new Door())
{
    Console.WriteLine("中に入る");
}
Console.WriteLine("外に出た");

class Door : IDisposable
{
    public Door() => Console.WriteLine("ドアを開けた");

    public void Dispose() => Console.WriteLine("ドアを閉じた");
}
