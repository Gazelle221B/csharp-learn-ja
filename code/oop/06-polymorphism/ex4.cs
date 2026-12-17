Fare[] fares = [new Fare(), new ChildFare(), new NightFare()];

foreach (Fare f in fares)
{
    Console.WriteLine($"{f.Name}: 3 km {f.Price(3)} 円、10 km {f.Price(10)} 円");
}

class Fare
{
    public virtual string Name => "ふつう";
    public virtual int Price(int km) => 100 + km * 20;
}

class ChildFare : Fare
{
    public override string Name => "こども";
    public override int Price(int km) => base.Price(km) / 2;
}

class NightFare : Fare
{
    public override string Name => "深夜";
    public override int Price(int km) => base.Price(km) + 500;
}
