using System.Threading.Channels;

// 確かめる側。書き換えない
await CheckAsync("朝", ["食パン", "メロンパン", "あんパン"]);
await CheckAsync("昼", []);
await CheckAsync("夕方", BreakDown());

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

async Task CheckAsync(string name, IEnumerable<string> breads)
{
    Console.WriteLine($"{name}の仕事");
    var belt = Channel.CreateBounded<string>(1);
    Task making = MakeAsync(belt.Writer, breads);

    // 終わりの合図を 1 秒待っても来なければ、あきらめる
    using var limit = new CancellationTokenSource(1000);
    try
    {
        await foreach (string bread in belt.Reader.ReadAllAsync(limit.Token))
        {
            Console.WriteLine($"  並べる: {bread}");
        }
        Console.WriteLine("  予定どおり終わり");
    }
    catch (OperationCanceledException)
    {
        Console.WriteLine("  終わりの合図が来ない");
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"  途中で終わり: {ex.Message}");
    }
    await making;
}
