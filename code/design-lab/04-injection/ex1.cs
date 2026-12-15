int hour = 16;
var desk = new Desk(() => hour);
foreach (int h in new[] { 16, 17, 18 })
{
    hour = h;
    Console.WriteLine($"{h}時 受付={desk.Open()}");
}

class Desk(Func<int> readHour)
{
    public bool Open() => readHour() < 17;
}
