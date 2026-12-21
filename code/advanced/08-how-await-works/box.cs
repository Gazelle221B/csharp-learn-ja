string first = SynchronizationContext.Current is null ? "なし" : "あり";
Console.WriteLine($"初めの受付箱: {first}");

var box = new ReceptionBox();
var parts = new TaskCompletionSource<string>();

// 受付箱がある場所で呼ぶ。await が、この箱を控える
SynchronizationContext.SetSynchronizationContext(box);
Task work = FitAsync(parts.Task);
// 同じスレッドで箱の設定をいったん外します。箱を設定したまま合図すると、
// その場で続きが動いて紙が入らないことがあるためです
SynchronizationContext.SetSynchronizationContext(null);

// 部品が届いた合図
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
