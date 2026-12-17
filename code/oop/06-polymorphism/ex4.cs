// 確かめる側(書き換えない)。初乗りと 1 km ごとの運賃を 2 通りにして、Fare 型の変数から呼ぶ
Check(100, 20);
Check(200, 30);

void Check(int baseFee, int perKm)
{
    Console.WriteLine($"初乗り {baseFee} 円、1 km {perKm} 円");
    Fare[] fares = [new Fare(baseFee, perKm), new ChildFare(baseFee, perKm), new NightFare(baseFee, perKm)];
    foreach (Fare f in fares)
    {
        Console.WriteLine($"{f.Name}: 3 km {f.Price(3)} 円、10 km {f.Price(10)} 円");
    }
}

class Fare
{
    private int baseFee;   // 初乗り。private なので、ChildFare や NightFare からは読めない
    private int perKm;     // 1 km ごとの運賃。これも private

    public Fare(int baseFee, int perKm)
    {
        this.baseFee = baseFee;
        this.perKm = perKm;
    }

    public virtual string Name => "ふつう";
    public virtual int Price(int km) => baseFee + km * perKm;
}

class ChildFare : Fare
{
    public ChildFare(int baseFee, int perKm) : base(baseFee, perKm)
    {
    }

    public override string Name => "こども";
    public override int Price(int km) => base.Price(km) / 2;
}

class NightFare : Fare
{
    public NightFare(int baseFee, int perKm) : base(baseFee, perKm)
    {
    }

    public override string Name => "深夜";
    public override int Price(int km) => base.Price(km) + 500;
}
