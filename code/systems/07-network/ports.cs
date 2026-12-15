// 宛先は「どの機械か(番地)」と「その中のどの窓口か(ポート)」の組
var waiting = new Dictionary<Endpoint, string>();
waiting[new Endpoint("192.0.2.10", 5000)] = "チャット";
waiting[new Endpoint("192.0.2.10", 7000)] = "対戦ゲーム";

Send(new Endpoint("192.0.2.10", 5000), "こんにちは");
Send(new Endpoint("192.0.2.10", 7000), "x=3");
Send(new Endpoint("192.0.2.10", 8000), "もしもし");
Send(new Endpoint("192.0.2.99", 5000), "こんにちは");

void Send(Endpoint to, string message)
{
    string result = waiting.TryGetValue(to, out string? app)
        ? $"{app}が受け取った"
        : "待っている窓口がない";
    Console.WriteLine($"{to.Address}:{to.Port} へ「{message}」 → {result}");
}

record Endpoint(string Address, int Port);
