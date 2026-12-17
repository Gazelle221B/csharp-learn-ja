Show(new Duration(1, 10), new Duration(2, 20));
Show(new Duration(0, 30), new Duration(0, 30));
Show(new Duration(2, 50), new Duration(1, 25));
Show(new Duration(0, 20), new Duration(0, 39));
Show(new Duration(0, 20), new Duration(0, 40));
Show(new Duration(1, 40), new Duration(2, 20));
Show(new Duration(5, 40), new Duration(2, 30));

void Show(Duration l, Duration r)
{
    Console.WriteLine($"{l} + {r} = {l + r}");
}

readonly struct Duration(int minutes, int seconds)
{
    public int Minutes { get; } = minutes;
    public int Seconds { get; } = seconds;

    public override string ToString() => $"{Minutes} 分 {Seconds} 秒";

    public static Duration operator +(Duration l, Duration r)
    {
        int seconds = l.Seconds + r.Seconds;
        int minutes = l.Minutes + r.Minutes;
        // TODO: 秒が 60 以上なら、60 秒ごとに 1 分へ繰り上げる
        return new Duration(minutes, seconds);
    }
}
