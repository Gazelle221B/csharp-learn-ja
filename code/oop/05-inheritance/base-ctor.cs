// new Car(...) の実行順を追う: 基底クラスのコンストラクターが先
Car car = new Car("N-1", 4);
Console.WriteLine($"{car.Id} は {car.Doors} ドア");

Console.WriteLine("---");
Truck truck = new Truck();

class Vehicle
{
    public string Id;

    public Vehicle(string id)
    {
        Id = id;
        Console.WriteLine($"Vehicle({id})");
    }
}

class Car : Vehicle
{
    public int Doors;

    // : base(...) で、基底クラスのどのコンストラクターを使うか指定する
    public Car(string id, int doors) : base(id)
    {
        Doors = doors;
        Console.WriteLine($"Car({id}, {doors})");
    }
}

class Truck : Vehicle
{
    // 引数なしで作れるように、基底クラスに渡す値を自分で決める
    public Truck() : base("T-0")
    {
        Console.WriteLine("Truck()");
    }
}
