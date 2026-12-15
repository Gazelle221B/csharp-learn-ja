int hour = 16;
var desk = new Desk(() => hour);
foreach (int h in new[] { 16, 17, 18 })
{
    hour = h;
    Console.WriteLine($"{h}時 受付={desk.Open()}");
}

class Desk(Func<int> readHour)
{
    // TODO: 呼ばれるたびに時計を読む
    public bool Open() => false;
}
