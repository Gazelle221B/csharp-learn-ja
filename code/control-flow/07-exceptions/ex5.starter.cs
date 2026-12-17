try
{
    Send();
    Console.WriteLine("画面: 送りました");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"画面: {ex.Message}");
    // ex の記録に、発生場所の Connect が残っているかを調べる
    bool kept = ex.ToString().Contains("Connect");
    Console.WriteLine($"発生場所の記録: {kept}");
}

void Send()
{
    try
    {
        Connect();
    }
    catch (InvalidOperationException)
    {
        Console.WriteLine("記録: 送信に失敗");
        // TODO: 受け止めた例外を、そのまま呼び出し元へ伝え直す
    }
}

void Connect()
{
    throw new InvalidOperationException("つながりません");
}
