// 「最初の 1 匹の記念品」は、1 回もらったら、通知の中で自分を解除します。
// 一覧を foreach で回している最中に解除すると、どうなるでしょうか。
Console.WriteLine("List と foreach の竿");
ListRod listRod = new ListRod();
listRod.Subscribe(new ListGift(listRod));
listRod.Subscribe(new Sound());
try
{
    listRod.Catch(new Fish("フナ", 20));
}
catch (InvalidOperationException)
{
    Console.WriteLine("  止まった: InvalidOperationException");
}

Console.WriteLine("event の竿");
EventRod eventRod = new EventRod();
eventRod.Caught += new EventGift(eventRod).OnCaught;
eventRod.Caught += fish => Console.WriteLine("  音: ♪ピロン");
eventRod.Catch(new Fish("フナ", 20));
eventRod.Catch(new Fish("コイ", 55));

record Fish(string Name, int Size);

interface ICatchListener
{
    void OnCaught(Fish fish);
}

class ListRod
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

class EventRod
{
    public event Action<Fish>? Caught;

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        Caught?.Invoke(fish);
    }
}

class ListGift : ICatchListener
{
    readonly ListRod rod;
    public ListGift(ListRod rod) => this.rod = rod;

    public void OnCaught(Fish fish)
    {
        Console.WriteLine($"  記念品: 最初の 1 匹は {fish.Name}");
        rod.Unsubscribe(this);
    }
}

class EventGift
{
    readonly EventRod rod;
    public EventGift(EventRod rod) => this.rod = rod;

    public void OnCaught(Fish fish)
    {
        Console.WriteLine($"  記念品: 最初の 1 匹は {fish.Name}");
        rod.Caught -= OnCaught;
    }
}

class Sound : ICatchListener
{
    public void OnCaught(Fish fish) => Console.WriteLine("  音: ♪ピロン");
}
