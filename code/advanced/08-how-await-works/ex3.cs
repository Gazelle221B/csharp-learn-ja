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

Console.WriteLine("4. もう失敗していた");
// FromException は、もう失敗で終わっている Task を作る
var failed = Task.FromException<string>(new FormatException("先に失敗"));
try
{
    box.Enter(() => OpenWhenReady(failed, Open));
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

// 練習用の受付箱。書き換えない。
// Queue を使うので、1 つのスレッドで順に操作する、この演習のような場面だけで使う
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
        try
        {
            work();
        }
        finally
        {
            // work が例外を投げても、同じスレッドで箱の設定を元に戻します。
            // 箱を設定したまま合図すると、その場で続きが動いて紙が入らないことがあるためです
            SetSynchronizationContext(before);
        }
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
