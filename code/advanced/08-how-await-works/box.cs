bool exists = SynchronizationContext.Current is not null;
Console.WriteLine($"初めから受付箱があるか: {exists}");

var box = new ReceptionBox();
var parts = new TaskCompletionSource<string>();

// 受付箱がある場所で呼ぶ。await が、この箱を控える
SynchronizationContext.SetSynchronizationContext(box);
Task work = FitAsync(parts.Task);
SynchronizationContext.SetSynchronizationContext(null);

// 部品が届く。この合図は、受付箱の外から出す
parts.SetResult("ベル");
Console.WriteLine($"受付箱の紙: {box.Count} 枚");
box.RunAll();
await work;

async Task FitAsync(Task<string> delivery)
{
    Console.WriteLine("部品を頼んだ");
    string part = await delivery;
    Console.WriteLine($"{part}を付けた");
}

// 続きを紙に書いてためる、練習用の受付箱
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
        while (papers.TryDequeue(out Action? next))
        {
            next();
        }
    }
}
