using System.Net;

// 片方だけ、待つ長さの上限を短くしておく
using var hasty = new HttpClient(new SilentSky())
{
    Timeout = TimeSpan.FromMilliseconds(50)
};
using var patient = new HttpClient(new SilentSky());

using var untouched = new CancellationTokenSource();
Console.WriteLine(await AskAsync(hasty, untouched.Token));

using var stop = new CancellationTokenSource();
Task<string> asking = AskAsync(patient, stop.Token);
stop.Cancel();
Console.WriteLine(await asking);

async Task<string> AskAsync(HttpClient client, CancellationToken token)
{
    try
    {
        return await client.GetStringAsync("https://sky.example/tonight", token);
    }
    catch (OperationCanceledException) when (token.IsCancellationRequested)
    {
        return "自分で取りやめた";
    }
    catch (OperationCanceledException ex) when (ex.InnerException is TimeoutException)
    {
        return "時間切れになった";
    }
    // どちらでもない例外は捕まえず、呼んだ側へそのまま渡す
}

// いつまでも返事をしない届け係。中止の合図だけは聞く
class SilentSky : HttpMessageHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        await Task.Delay(Timeout.Infinite, cancellationToken);
        return new HttpResponseMessage(HttpStatusCode.OK);
    }
}
