Employee[] staff = [new FullTime("佐藤", 300000), new PartTime("鈴木", 1000, 80)];

foreach (Employee e in staff)
{
    Console.WriteLine($"{e.Name}: {e.Pay()}");
}

// TODO: Pay を abstract メソッド(本体なし)にする
abstract class Employee(string name)
{
    public string Name { get; } = name;
    public int Pay() => 0;
}

// TODO: Pay を override して、月給(monthly)をそのまま返す
class FullTime(string name, int monthly) : Employee(name)
{
}

// TODO: Pay を override して、時給(hourly) × 働いた時間(hours) を返す
class PartTime(string name, int hourly, int hours) : Employee(name)
{
}
