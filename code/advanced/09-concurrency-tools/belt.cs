using System.Threading.Channels;

var belt = Channel.CreateBounded<string>(2);
Task making = MakeAsync(belt.Writer);

await foreach (string bread in belt.Reader.ReadAllAsync())
{
    Console.WriteLine($"棚に並べる: {bread}");
}
await making;
Console.WriteLine("全部並べた");

async Task MakeAsync(ChannelWriter<string> writer)
{
    string[] breads = ["食パン", "メロンパン", "クロワッサン"];
    foreach (string bread in breads)
    {
        await writer.WriteAsync(bread);   // 満杯なら空くまで待つ
    }
    writer.Complete();                    // もう載せない
}
