// 確かめる側(書き換えない)。上限の違う 4 つのカウンターを、5 回ずつ増やす。
// 知らせを受けた時点の Value も表示して、知らせる時機を確かめる
Counter[] counters = [new Counter(3), new Counter(1), new Counter(10), new Counter(5)];
foreach (Counter counter in counters)
{
    counter.ReachedLimit += (sender, e) => Console.WriteLine($"上限 {e.Limit} に到達(このときの値 {counter.Value})");
    for (int i = 0; i < 5; i++)
    {
        counter.Increment();
    }
    Console.WriteLine($"最終値 {counter.Value}");
}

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
        if (Value == limit)
        {
            ReachedLimit?.Invoke(this, new LimitEventArgs(limit));
        }
    }
}
