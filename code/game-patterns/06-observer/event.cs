// C# の event は、「聞きたい相手の一覧」を言葉の仕組みとして持っています。
// += で登録、-= で解除、Invoke で一覧の全員を順に呼びます。
Rod rod = new Rod();
FishBook book = new FishBook();
Contest contest = new Contest();
rod.Caught += book.OnCaught;
rod.Caught += fish => Console.WriteLine("  音: ♪ピロン");
rod.Caught += contest.OnCaught;

rod.Catch(new Fish("フナ", 20));
rod.Catch(new Fish("フナ", 18));
Console.WriteLine($"大会の記録: {contest.Count} 匹");

record Fish(string Name, int Size);

class Rod
{
    public event Action<Fish>? Caught;

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        Caught?.Invoke(fish);
        // 全員が終わるまで、ここへは戻りません
        Console.WriteLine("  (竿に戻った)");
    }
}

class FishBook
{
    readonly List<string> names = new List<string>();

    public void OnCaught(Fish fish)
    {
        if (names.Contains(fish.Name)) return;
        names.Add(fish.Name);
        Console.WriteLine($"  図鑑: {fish.Name} を登録({names.Count} 種類目)");
    }
}

class Contest
{
    public int Count { get; private set; }

    public void OnCaught(Fish fish)
    {
        Count++;
        Console.WriteLine($"  大会: {Count} 匹目");
    }
}
