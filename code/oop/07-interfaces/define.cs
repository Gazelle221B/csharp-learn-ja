// 「飛べる」「泳げる」という能力を、別々のインターフェースで表す
Duck duck = new Duck("ダック");
duck.Fly();
duck.Swim();

Fish fish = new Fish("サバ");
fish.Swim();

// インターフェースは、実装する型が持つべきメンバーの約束
interface IFlyable
{
    void Fly();
}

interface ISwimmable
{
    void Swim();
}

// 複数のインターフェースを、カンマで区切って実装できる
class Duck(string name) : IFlyable, ISwimmable
{
    public void Fly() => Console.WriteLine($"{name} が飛ぶ");
    public void Swim() => Console.WriteLine($"{name} が泳ぐ");
}

class Fish(string name) : ISwimmable
{
    public void Swim() => Console.WriteLine($"{name} が泳ぐ");
}
