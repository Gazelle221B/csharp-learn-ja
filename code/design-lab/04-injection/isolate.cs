var cases = new[] { (16, 1), (17, 0), (16, 1) };
foreach (var (h, expected) in cases)
{
    var log = new List<int>();
    var desk = new Desk(() => h, log.Add);
    desk.Lend(2);
    Console.WriteLine($"{h}時 {log.Count}件 一致={expected == log.Count}");
}

class Desk(Func<int> hour, Action<int> send)
{
    public void Lend(int want)
    {
        if (hour() < 17 && want >= 1 && want <= 3) send(want);
    }
}
