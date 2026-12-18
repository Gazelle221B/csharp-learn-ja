// 確かめる側(書き換えない)。Employee 型の変数から Pay を呼ぶ
Employee[] staff =
[
    new FullTime("佐藤", 300000),
    new PartTime("鈴木", 1000, 80),
    new PartTime("高橋", 1250, 12),
    new FullTime("林", 245000),
];

foreach (Employee e in staff)
{
    Console.WriteLine($"{e.Name}: {e.Pay()}");
}

abstract class Employee(string name)
{
    public string Name { get; } = name;
    public abstract int Pay();
}

class FullTime(string name, int monthly) : Employee(name)
{
    public override int Pay() => monthly;
}

class PartTime(string name, int hourly, int hours) : Employee(name)
{
    public override int Pay() => hourly * hours;
}
