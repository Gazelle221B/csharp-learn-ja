// 確かめる側(書き換えない)。Vehicle 型の変数から Move を呼ぶ
Vehicle[] vehicles = [new Car(), new Bicycle(), new Vehicle()];

foreach (Vehicle v in vehicles)
{
    Console.WriteLine(v.Move());
}

class Vehicle
{
    // TODO 1: 派生クラスで上書きできるようにする
    public string Move() => "進む";
}

// TODO 2: Move を上書きして「車が走る」を返す
class Car : Vehicle
{
}

// TODO 3: Move を上書きして「自転車をこぐ」を返す
class Bicycle : Vehicle
{
}
