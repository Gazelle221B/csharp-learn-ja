Manager m = new Manager("佐藤", 400000, 5);
Manager n = new Manager("田中", 520000, 0);
m.Report();
n.Report();

class Employee
{
    // 読むだけ。値を入れられるのは、このコンストラクターだけ
    public string Name { get; }
    public int Salary { get; }

    public Employee(string name, int salary)
    {
        Name = name;
        Salary = salary;
    }
}

class Manager : Employee
{
    public int TeamSize;

    // TODO: 受け取った名前と給与を、基底クラスに渡す
    public Manager(string name, int salary, int teamSize) : base("", 0)
    {
        TeamSize = teamSize;
    }

    public void Report()
    {
        Console.WriteLine($"{Name} 給与 {Salary}円 部下 {TeamSize}人");
    }
}
