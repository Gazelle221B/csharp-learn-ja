// 竿は「釣れたことを聞きたい相手」の一覧だけを持ちます。相手が誰かは知りません。
// 聞きたい相手は、自分で一覧に入ります(登録)。
Rod rod = new Rod();
Contest contest = new Contest();
rod.Subscribe(new FishBook());
rod.Subscribe(new Sound());
rod.Subscribe(new Banner());
rod.Subscribe(contest);

rod.Catch(new Fish("フナ", 20));
rod.Catch(new Fish("コイ", 55));
Console.WriteLine($"大会の記録: {contest.Count} 匹");

record Fish(string Name, int Size);

// 釣れたことを聞く相手が守る約束です。
interface ICatchListener
{
    void OnCaught(Fish fish);
}

class Rod
{
    readonly List<ICatchListener> listeners = new List<ICatchListener>();

    public void Subscribe(ICatchListener listener) => listeners.Add(listener);
    public void Unsubscribe(ICatchListener listener) => listeners.Remove(listener);

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        foreach (ICatchListener listener in listeners)
        {
            listener.OnCaught(fish);
        }
    }
}

class FishBook : ICatchListener
{
    readonly List<string> names = new List<string>();

    public void OnCaught(Fish fish)
    {
        if (names.Contains(fish.Name)) return;
        names.Add(fish.Name);
        Console.WriteLine($"  図鑑: {fish.Name} を登録({names.Count} 種類目)");
    }
}

class Sound : ICatchListener
{
    public void OnCaught(Fish fish) => Console.WriteLine("  音: ♪ピロン");
}

class Banner : ICatchListener
{
    public void OnCaught(Fish fish)
    {
        if (fish.Size >= 50) Console.WriteLine($"  画面: 大物! {fish.Size}cm");
    }
}

class Contest : ICatchListener
{
    public int Count { get; private set; }
    public void OnCaught(Fish fish) => Count++;
}
