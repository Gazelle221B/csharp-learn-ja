Vehicle[] vehicles = [new Car(), new Bicycle()];

foreach (Vehicle v in vehicles)
{
    Console.WriteLine(v.Move());
}

class Vehicle
{
    // TODO: virtual を付けて、後から上書きできるようにする
    public string Move() => "進む";
}

// TODO: Move を上書きして "車が走る" を返す
class Car : Vehicle
{
}

// TODO: Move を上書きして "自転車をこぐ" を返す
class Bicycle : Vehicle
{
}
