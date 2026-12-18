// 確かめる側(書き換えない)。1 つ送り終えてから、次を送る。3 つ目は、送る途中で失敗する
await SendAsync("写真", () => { });
await SendAsync("動画", () => { });
try
{
    await SendAsync("音声", () => { throw new InvalidOperationException("音声 は途中で切れた"); });
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}
Console.WriteLine("おしまい");

// check は、送ったデータを確かめる処理。失敗すると例外を投げる
async Task SendAsync(string name, Action check)
{
    // TODO: upload を await using で使い、このメソッドを抜ける前に後片付けを待つ。
    //       check() が例外を投げても、後片付けを済ませてから抜ける
    var upload = new Upload(name);
    Console.WriteLine($"{name} を送る");
    check();
    await Task.Delay(1);
}

class Upload : IAsyncDisposable
{
    private readonly string _name;

    public Upload(string name)
    {
        _name = name;
        Console.WriteLine($"{_name}: つなぐ");
    }

    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10);   // 送りかけのデータを送り切るまで待つ
        Console.WriteLine($"{_name}: 送り終えて切った");
    }
}
