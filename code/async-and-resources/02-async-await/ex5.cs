// 確かめる側(書き換えない)。どちらが先に終わるかを入れ替えて確かめる
Console.WriteLine(await FirstReplyAsync(ReplyAsync("A 店", 100), ReplyAsync("B 店", 10)));
Console.WriteLine(await FirstReplyAsync(ReplyAsync("C 店", 10), ReplyAsync("D 店", 100)));
Console.WriteLine(await FirstReplyAsync(ReplyAsync("E 店", 30), Task.FromResult("F 店")));

// shop の返事が、ms ミリ秒後に届く
async Task<string> ReplyAsync(string shop, int ms)
{
    await Task.Delay(ms);
    return shop;
}

async Task<string> FirstReplyAsync(Task<string> a, Task<string> b)
{
    Task<string> first = await Task.WhenAny(a, b);
    return await first;
}
