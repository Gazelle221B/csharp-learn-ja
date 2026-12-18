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
    // TODO 1: 処理を書かない abstract メソッドにする
    public int Pay() => 0;
}

// TODO 2: Pay を上書きして、月給をそのまま返す
class FullTime(string name, int monthly) : Employee(name)
{
    public int Monthly => monthly;
}

// TODO 3: Pay を上書きして、時給と時間から求めた額を返す
class PartTime(string name, int hourly, int hours) : Employee(name)
{
    public int Hourly => hourly;
    public int Hours => hours;
}
