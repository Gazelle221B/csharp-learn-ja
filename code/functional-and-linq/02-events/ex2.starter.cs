var counter = new Counter(3);
counter.ReachedLimit += (sender, e) => Console.WriteLine($"上限 {e.Limit} に到達");

for (int i = 0; i < 5; i++)
{
    counter.Increment();
}
Console.WriteLine($"最終値 {counter.Value}");

class LimitEventArgs(int limit) : EventArgs
{
    public int Limit { get; } = limit;
}

class Counter(int limit)
{
    public int Value { get; private set; }

    public event EventHandler<LimitEventArgs>? ReachedLimit;

    public void Increment()
    {
        Value++;
        // TODO: Value が limit と等しくなった瞬間に ReachedLimit を発生させる
    }
}
