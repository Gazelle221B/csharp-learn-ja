foreach (int h in new[] { 16, 17 })
{
    var desk = new Desk(() => h);
    Console.WriteLine($"{h}時 {desk.Open()}");
}

class Desk(Func<int> readHour)
{
    public bool Open() => readHour() < 17;
}
