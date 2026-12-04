// using 宣言: 宣言したスコープの終わりで、宣言と逆の順に Dispose される
Console.WriteLine("-- ブロック開始 --");
{
    using var a = new Lamp("A");
    using var b = new Lamp("B");
    a.TurnOn();
    b.TurnOn();
    Console.WriteLine("-- ブロックの最後の行 --");
}
Console.WriteLine("-- ブロック終了 --");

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
