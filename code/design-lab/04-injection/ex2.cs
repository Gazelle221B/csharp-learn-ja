var log = new List<int>();
var desk = new Desk(3, log.Add);
foreach (int want in new[] { 0, 2, 2, 1 })
    desk.Lend(want);
Console.WriteLine($"通知{log.Count}件");
Console.WriteLine(string.Join("→", log));

class Desk(int left, Action<int> send)
{
    public void Lend(int want)
    {
        if (want < 1 || want > 3 || want > left) return;
        left -= want;
        send(want);
    }
}
