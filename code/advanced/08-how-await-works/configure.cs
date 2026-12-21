Console.WriteLine("1. そのまま await");
await TryAsync(back: true, arrived: false);

Console.WriteLine("2. ConfigureAwait(false)");
await TryAsync(back: false, arrived: false);

Console.WriteLine("3. ConfigureAwait(false)");
await TryAsync(back: false, arrived: true);

async Task TryAsync(bool back, bool arrived)
{
    var parts = new TaskCompletionSource();   // 部品が届いた合図
    Task delivery = arrived ? Task.CompletedTask : parts.Task;
    Console.WriteLine(arrived ? "  部品: もう届いている" : "  部品: 後から届く");

    var box = new ReceptionBox();
    SynchronizationContext.SetSynchronizationContext(box);
    Task<bool> work = FitAsync(delivery, back);
    // 同じスレッドで箱の設定をいったん外します。箱を設定したまま合図すると、
    // その場で続きが動いて紙が入らないことがあるためです
    SynchronizationContext.SetSynchronizationContext(null);

    parts.TrySetResult();
    Console.WriteLine($"  受付箱の紙: {box.Count} 枚");
    box.RunAll();
    string seen = await work ? "あり" : "なし";
    Console.WriteLine($"  続きの時の受付箱: {seen}");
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
    // 続きを動かしている間に、受付箱が設定されているかを調べる
    return SynchronizationContext.Current is ReceptionBox;
}

// 続きを紙に書いてためる、練習用の受付箱。
// Queue を使うので、1 つのスレッドで順に操作する、この例のような場面だけで使う
class ReceptionBox : SynchronizationContext
{
    private readonly Queue<Action> papers = new();
    public int Count => papers.Count;

    public override void Post(SendOrPostCallback d, object? state)
    {
        papers.Enqueue(() => d(state));
    }

    // 係の仕事。紙の続きを動かす間は、この箱を設定しておく
    public void RunAll()
    {
        SynchronizationContext? before = Current;
        SetSynchronizationContext(this);
        try
        {
            while (papers.TryDequeue(out Action? next))
            {
                next();
            }
        }
        finally
        {
            SetSynchronizationContext(before);
        }
    }
}
