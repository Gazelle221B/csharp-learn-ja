var box = new ReceptionBox();

// 確かめる側。書き換えない
Console.WriteLine("1. もう届いている");
box.Enter(() => OpenWhenReady(Task.FromResult("ベル"), Open));
Console.WriteLine($"受付箱の紙: {box.Count} 枚");

Console.WriteLine("2. 後から届く");
var later = new TaskCompletionSource<string>();
box.Enter(() => OpenWhenReady(later.Task, Open));
Console.WriteLine("ほかの仕事");
later.SetResult("ライト");
Console.WriteLine($"受付箱の紙: {box.Count} 枚");
box.RunAll();

Console.WriteLine("3. 届かなかった");
var lost = new TaskCompletionSource<string>();
box.Enter(() => OpenWhenReady(lost.Task, Open));
lost.SetException(new FormatException("住所が違う"));
try
{
    box.RunAll();
    Console.WriteLine("失敗に気付かない");
}
catch (FormatException ex)
{
    Console.WriteLine($"失敗: {ex.Message}");
}

void Open(string part)
{
    Console.WriteLine($"{part}の箱を開けた");
}

void OpenWhenReady(Task<string> delivery, Action<string> open)
{
    var awaiter = delivery.GetAwaiter();
    if (awaiter.IsCompleted)
    {
        open(awaiter.GetResult());
        return;
    }
    awaiter.OnCompleted(() => open(awaiter.GetResult()));
}

// 練習用の受付箱。書き換えない
class ReceptionBox : SynchronizationContext
{
    private readonly Queue<Action> papers = new();
    public int Count => papers.Count;

    public override void Post(SendOrPostCallback d, object? state)
    {
        papers.Enqueue(() => d(state));
    }

    // 受付箱がある場所で work を動かす
    public void Enter(Action work)
    {
        SynchronizationContext? before = Current;
        SetSynchronizationContext(this);
        work();
        SetSynchronizationContext(before);
    }

    public void RunAll()
    {
        while (papers.TryDequeue(out Action? next))
        {
            next();
        }
    }
}
