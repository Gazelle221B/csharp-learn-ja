var shelf = Task.CompletedTask;  // もう届いている部品

var partsA = new TaskCompletionSource();
Console.WriteLine("そのまま await、届くのは後");
await TryAsync(partsA.Task, back: true, partsA);

var partsB = new TaskCompletionSource();
Console.WriteLine("ConfigureAwait(false)、届くのは後");
await TryAsync(partsB.Task, back: false, partsB);

Console.WriteLine("ConfigureAwait(false)、もう届いている");
await TryAsync(shelf, back: false, null);

async Task TryAsync(Task delivery, bool back, TaskCompletionSource? parts)
{
    var box = new ReceptionBox();
    SynchronizationContext.SetSynchronizationContext(box);
    Task<bool> work = FitAsync(delivery, back);
    SynchronizationContext.SetSynchronizationContext(null);

    parts?.SetResult();
    int papers = box.Count;
    box.RunAll();
    string place = await work ? "受付箱の係" : "受付箱の外";
    Console.WriteLine($"  紙 {papers} 枚、続きは{place}");
}

async Task<bool> FitAsync(Task delivery, bool back)
{
    if (back)
    {
        await delivery;
    }
    else
    {
        await delivery.ConfigureAwait(false);
    }
    // 続きが動いている場所を調べる
    return SynchronizationContext.Current is ReceptionBox;
}

class ReceptionBox : SynchronizationContext
{
    private readonly Queue<Action> papers = new();
    public int Count => papers.Count;

    public override void Post(SendOrPostCallback d, object? state)
    {
        papers.Enqueue(() => d(state));
    }

    public void RunAll()
    {
        SetSynchronizationContext(this);
        while (papers.TryDequeue(out Action? next))
        {
            next();
        }
        SetSynchronizationContext(null);
    }
}
