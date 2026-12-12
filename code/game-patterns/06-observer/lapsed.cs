// 釣り大会は、始まると竿に登録し、2 匹釣れたら終わります。
// 春の大会は、終わるときに解除(-=)を忘れています。夏の大会は解除します。
Rod rod = new Rod();

Contest spring = new Contest("春の大会");
rod.Caught += spring.OnCaught;
rod.Catch(new Fish("フナ", 20));
rod.Catch(new Fish("コイ", 55));
spring.Finish(); // 解除を忘れた

Contest summer = new Contest("夏の大会");
rod.Caught += summer.OnCaught;
rod.Catch(new Fish("アユ", 25));
rod.Catch(new Fish("フナ", 18));
summer.Finish();
rod.Caught -= summer.OnCaught; // 解除した

rod.Catch(new Fish("コイ", 60));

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
    bool finished;

    public Contest(string name) => this.name = name;

    public void Finish()
    {
        finished = true;
        Console.WriteLine($"-- {name}が終わった({count} 匹)");
    }

    public void OnCaught(Fish fish)
    {
        count++;
        string note = finished ? "(もう終わったのに)" : "";
        Console.WriteLine($"  {name}: {count} 匹目{note}");
    }
}
