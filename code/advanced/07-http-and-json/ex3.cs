using System.Net;

using var client = new HttpClient(new FakeSky())
{
    Timeout = TimeSpan.FromMilliseconds(50)
};
using var untouched = new CancellationTokenSource();
Console.WriteLine(await AskAsync("tonight", untouched.Token));
Console.WriteLine(await AskAsync("mountain", untouched.Token));
Console.WriteLine(await AskAsync("silent", untouched.Token));

// どちらの理由でもない中止。例外がここまで届けばよい
try
{
    Console.WriteLine(await AskAsync("closed", untouched.Token));
}
catch (OperationCanceledException)
{
    Console.WriteLine("ほかの理由で中止");
}

using var stop = new CancellationTokenSource();
stop.Cancel();
Console.WriteLine(await AskAsync("tonight", stop.Token));

async Task<string> AskAsync(string page, CancellationToken token)
{
    try
    {
        return await client.GetStringAsync($"https://sky.example/{page}", token);
    }
    catch (HttpRequestException)
    {
        return "問い合わせに失敗";
    }
    catch (OperationCanceledException) when (token.IsCancellationRequested)
    {
        return "取りやめた";
    }
    catch (OperationCanceledException ex) when (ex.InnerException is TimeoutException)
    {
        return "時間切れ";
    }
}

class FakeSky : HttpMessageHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        string path = request.RequestUri!.AbsolutePath;
        if (path == "/mountain")
        {
            throw new HttpRequestException("回線につながらない");
        }
        if (path == "/closed")
        {
            throw new OperationCanceledException("届け係が中止した");
        }
        if (path == "/silent")
        {
            await Task.Delay(Timeout.Infinite, cancellationToken);
        }
        cancellationToken.ThrowIfCancellationRequested();
        return new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("晴れ")
        };
    }
}
