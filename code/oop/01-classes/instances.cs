// 同じクラスから、独立したインスタンスをいくつでも作れる
Light kitchen = new Light();
Light bedroom = new Light();

kitchen.Name = "キッチン";
bedroom.Name = "寝室";

kitchen.TurnOn();   // kitchen だけが変わる
kitchen.Report();
bedroom.Report();

class Light
{
    public string Name = "";
    public bool IsOn;

    public void TurnOn()
    {
        IsOn = true;
    }

    public void Report()
    {
        string state = IsOn ? "点灯" : "消灯";
        Console.WriteLine($"{Name}: {state}");
    }
}
