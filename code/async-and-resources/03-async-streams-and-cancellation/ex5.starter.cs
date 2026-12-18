// 確かめる側(書き換えない)。1 つ送り終えてから、次を送る
await SendAsync("写真");
await SendAsync("動画");
Console.WriteLine("すべて送った");

async Task SendAsync(string name)
{
    // TODO: upload を await using で使い、このメソッドを抜ける前に後片付けを待つ
    var upload = new Upload(name);
    Console.WriteLine($"{name} を送る");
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
