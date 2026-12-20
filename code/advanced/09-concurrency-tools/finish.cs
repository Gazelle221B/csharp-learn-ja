using System.Threading.Channels;

var morning = Channel.CreateUnbounded<string>();
morning.Writer.TryWrite("食パン");
morning.Writer.Complete();
Console.WriteLine($"後から載せる: {morning.Writer.TryWrite("メロンパン")}");
await ShowAsync(morning.Reader);

var evening = Channel.CreateUnbounded<string>();
evening.Writer.TryWrite("あんパン");
evening.Writer.Complete(new InvalidOperationException("窯の故障"));
await ShowAsync(evening.Reader);

async Task ShowAsync(ChannelReader<string> reader)
{
    try
    {
        await foreach (string bread in reader.ReadAllAsync())
        {
            Console.WriteLine($"並べる: {bread}");
        }
        Console.WriteLine("予定どおり終わり");
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"途中で終わり: {ex.Message}");
    }
}
