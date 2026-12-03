// async メソッドの例外は Task の中に入り、await したところで取り出される
Task failing = FailAsync();
Console.WriteLine($"呼び出しは例外なしで戻った。Task の状態: {failing.Status}");

try
{
    await failing;
    Console.WriteLine("ここには来ない");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"await で受け取った: {ex.Message}");
}

async Task FailAsync()
{
    await Task.Delay(10);
    throw new InvalidOperationException("在庫がない");
}
