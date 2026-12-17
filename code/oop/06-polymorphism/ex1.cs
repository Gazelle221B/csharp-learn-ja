// 確かめる側(書き換えない)。Vehicle 型の変数から Move を呼ぶ
Vehicle[] vehicles = [new Car(), new Bicycle(), new Vehicle()];

foreach (Vehicle v in vehicles)
{
    Console.WriteLine(v.Move());
}

class Vehicle
{
    public virtual string Move() => "進む";
}

class Car : Vehicle
{
    public override string Move() => "車が走る";
}

class Bicycle : Vehicle
{
    public override string Move() => "自転車をこぐ";
}
