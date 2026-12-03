// 例外が起きても using は Dispose を呼ぶ(try/finally と同じ働き)
try
{
    using var lamp = new Lamp("机のライト");
    lamp.TurnOn();
    throw new InvalidOperationException("停電");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"捕まえた: {ex.Message}");
}

class Lamp : IDisposable
{
    private readonly string _name;

    public Lamp(string name)
    {
        _name = name;
        Console.WriteLine($"{_name}: 用意した");
    }

    public void TurnOn() => Console.WriteLine($"{_name}: 点灯");

    public void Dispose() => Console.WriteLine($"{_name}: 消灯して片付けた");
}
