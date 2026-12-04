Counter c = new();
c.Increment();
c.Increment();
Console.WriteLine(c.Describe());

partial class Counter
{
    public int Count { get; private set; }

    public void Increment() => Count++;
}

partial class Counter
{
    public string Describe() => $"カウント: {Count}";
}
