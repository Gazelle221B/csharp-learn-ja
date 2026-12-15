var log = new List<string>();
var desk = new Desk(new FixedHour(16), log.Add);
desk.Lend(2);
desk.Lend(4);
Console.WriteLine($"通知{log.Count}件");
Console.WriteLine(string.Join("/", log));

interface IClock { int Hour(); }

class FixedHour(int h) : IClock
{
    public int Hour() => h;
}

class Desk(IClock clock, Action<string> send)
{
    public void Lend(int want)
    {
        if (clock.Hour() >= 17 || want < 1 || want > 3) return;
        send($"貸出{want}枚");
    }
}
