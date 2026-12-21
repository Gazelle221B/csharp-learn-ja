Counter[] counters = [new Counter(), new Counter()];

// IStep の変数に入れるたびに、写しが箱に入る
foreach (IStep step in counters)
{
    step.Step();
}
Console.WriteLine($"箱に入れた: {counters[0].Count}");

StepAll(counters);
Console.WriteLine($"箱に入れない: {counters[0].Count}");

// T のまま呼ぶので、箱を作らず、配列の中の値そのものが増える
static void StepAll<T>(T[] items) where T : IStep
{
    for (int i = 0; i < items.Length; i++)
    {
        items[i].Step();
    }
}

interface IStep
{
    void Step();
}

struct Counter : IStep
{
    public int Count;
    public void Step() => Count++;
}
