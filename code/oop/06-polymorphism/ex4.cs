// 確かめる側(書き換えない)。初乗りを 100 円と 200 円にして、Fare 型の変数から呼ぶ
int[] baseFees = [100, 200];
foreach (int baseFee in baseFees)
{
    Console.WriteLine($"初乗り {baseFee} 円");
    Fare[] fares = [new Fare { BaseFee = baseFee }, new ChildFare { BaseFee = baseFee }, new NightFare { BaseFee = baseFee }];
    foreach (Fare f in fares)
    {
        Console.WriteLine($"{f.Name}: 3 km {f.Price(3)} 円、10 km {f.Price(10)} 円");
    }
}

class Fare
{
    public int BaseFee = 100;   // 初乗り
    public virtual string Name => "ふつう";
    public virtual int Price(int km) => BaseFee + km * 20;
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
