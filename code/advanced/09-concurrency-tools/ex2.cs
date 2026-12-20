using System.Threading.Channels;

// 確かめる側。書き換えない
// 朝は、満杯のベルトへ載せようとするまで取らない
await CheckAsync("朝", ["食パン", "メロンパン", "あんパン"], true);
await CheckAsync("昼", [], false);
await CheckAsync("夕方", BreakDown(), false);

async Task MakeAsync(ChannelWriter<string> writer, IEnumerable<string> breads)
{
    try
    {
        foreach (string bread in breads)
        {
            await writer.WriteAsync(bread);
        }
        writer.Complete();
    }
    catch (InvalidOperationException ex)
    {
        writer.Complete(ex);
    }
}

// 2 個目を作る前に、窯が壊れる
IEnumerable<string> BreakDown()
{
    yield return "クロワッサン";
    throw new InvalidOperationException("窯の故障");
}

async Task CheckAsync(string name, IEnumerable<string> breads, bool waitFull)
{
    Console.WriteLine($"{name}の仕事");
    var belt = Channel.CreateBounded<string>(1);
    var full = new TaskCompletionSource();   // 満杯なのに載せようとした合図
    Task making = MakeAsync(new WatchedWriter(belt.Writer, full), breads);
    if (waitFull)
    {
        await full.Task;
    }

    // 終わりの合図が来るまで取り続ける
    try
    {
        await foreach (string bread in belt.Reader.ReadAllAsync())
        {
            Console.WriteLine($"  並べる: {bread}");
        }
        Console.WriteLine("  予定どおり終わり");
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"  途中で終わり: {ex.Message}");
    }
    await making;
}

// 採点用の載せる口。書き換えない。
// 載せる物はそのままベルトへ渡し、満杯なのに載せようとしたら合図する
class WatchedWriter : ChannelWriter<string>
{
    private readonly ChannelWriter<string> belt;
    private readonly TaskCompletionSource full;

    public WatchedWriter(ChannelWriter<string> belt, TaskCompletionSource full)
    {
        this.belt = belt;
        this.full = full;
    }

    // 待たずに載せる。満杯なら false を返す
    public override bool TryWrite(string item)
    {
        bool written = belt.TryWrite(item);
        if (!written)
        {
            full.TrySetResult();
        }
        return written;
    }

    // 空くまで待つ。WriteAsync も、満杯ならここで待つ
    public override ValueTask<bool> WaitToWriteAsync(
        CancellationToken token = default)
    {
        ValueTask<bool> waiting = belt.WaitToWriteAsync(token);
        if (!waiting.IsCompleted)
        {
            full.TrySetResult();
        }
        return waiting;
    }

    // 終わりを知らせる
    public override bool TryComplete(Exception? error = null)
    {
        return belt.TryComplete(error);
    }
}
