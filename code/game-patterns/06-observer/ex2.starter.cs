// 春の大会は、1 匹釣れたら終わります。終わった大会が、その後の魚を数えないようにします。TODO を書いてください。
Rod rod = new Rod();
rod.Caught += fish => Console.WriteLine("  音: ♪ピロン");

Contest spring = new Contest("春の大会");
rod.Caught += spring.OnCaught;
rod.Catch(new Fish("フナ", 20));
spring.Finish();
// TODO: 終わった大会を、竿の Caught から解除する

rod.Catch(new Fish("コイ", 55));

record Fish(string Name, int Size);

class Rod
{
    public event Action<Fish>? Caught;

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        Caught?.Invoke(fish);
    }
}

class Contest
{
    readonly string name;
    int count;

    public Contest(string name) => this.name = name;

    public void Finish() => Console.WriteLine($"-- {name}が終わった({count} 匹)");

    public void OnCaught(Fish fish)
    {
        count++;
        Console.WriteLine($"  {name}: {count} 匹目");
    }
}
