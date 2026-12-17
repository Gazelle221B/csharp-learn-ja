Vehicle bus = new Vehicle();
bus.Name = "バス";
bus.Drive(12);
bus.Show();

// TODO 3: 下の 9 行のコメントを外す。外したあとは書き換えない
// Taxi taxi = new Taxi();
// taxi.Name = "タクシー";
// taxi.Ride(3);
// Console.WriteLine($"運賃: {taxi.Fare} 円");
// taxi.Drive(5);              // 客を乗せずに走る
// taxi.Ride(2);
// Vehicle vehicle = taxi;     // Taxi は Vehicle として扱える
// vehicle.Show();
// Console.WriteLine($"運賃: {taxi.Fare} 円");

class Vehicle
{
    public string Name = "";
    public int Distance;

    public void Drive(int km)
    {
        Distance += km;
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: {Distance} km");
    }
}

// TODO 1: Vehicle の機能を引き継ぐようにする
class Taxi
{
    public int Fare;

    // 客を乗せて走る。運賃は 1 km につき 400 円
    public void Ride(int km)
    {
        // TODO 2: 引き継いだ処理で走り、運賃を足す
    }
}
