Counter c = new Counter();
c.Increment();
c.Increment();
Console.WriteLine(c.Describe());
c.Reset();
Console.WriteLine(c.Describe());
c.Increment();
Console.WriteLine(c.Describe());

// ツールが作った側(書き換えない)
partial class Counter
{
    public int Count { get; private set; }

    public void Increment() => Count++;
}

// 自分で書く側
partial class Counter
{
    public string Describe() => $"カウント: {Count}";

    public void Reset() => Count = 0;
}
