// 破棄に待ちが必要なものは IAsyncDisposable と await using
await using (var session = new Session("S1"))
{
    Console.WriteLine("セッション中");
}

await using var session2 = new Session("S2");
Console.WriteLine("S2 はスコープの終わりで破棄される");

sealed class Session : IAsyncDisposable
{
    private readonly string _name;

    public Session(string name)
    {
        _name = name;
        Console.WriteLine($"{_name}: 開始");
    }

    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10); // 送信中のデータを書き出すイメージ
        Console.WriteLine($"{_name}: 後片付け完了");
    }
}
