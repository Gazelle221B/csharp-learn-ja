// 手動で Dispose を呼ぶ形。途中で失敗すると片付けが飛ぶ弱点がある
var lamp = new Lamp("机のライト");
lamp.TurnOn();
Console.WriteLine("作業中...");
lamp.Dispose();
Console.WriteLine("終了");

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
