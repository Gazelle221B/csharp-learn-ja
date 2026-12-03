Counter c = new();
c.Increment();
c.Increment();
Console.WriteLine(c.Describe());

// TODO: Counter を partial クラスにして、Describe を別の宣言に移す
class Counter
{
    public int Count { get; private set; }

    public void Increment() => Count++;

    public string Describe() => $"カウント: {Count}";
}
