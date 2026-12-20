using System.Net;

using var client = new HttpClient(new FakeSky());
Console.WriteLine(await AskAsync("tonight"));
Console.WriteLine(await AskAsync("yesterday"));
Console.WriteLine(await AskAsync("mountain"));

async Task<string> AskAsync(string page)
{
    try
    {
        return await client.GetStringAsync($"https://sky.example/{page}");
    }
    catch (HttpRequestException ex) when (ex.StatusCode is not null)
    {
        return $"返事は来たが、番号は {(int)ex.StatusCode}";
    }
    catch (HttpRequestException)
    {
        return "例外に番号が付いていない";
    }
}

class FakeSky : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        string path = request.RequestUri!.AbsolutePath;
        if (path == "/mountain")
        {
            throw new HttpRequestException("回線につながらない");
        }
        if (path != "/tonight")
        {
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.NotFound));
        }
        var response = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("晴れ")
        };
        return Task.FromResult(response);
    }
}
