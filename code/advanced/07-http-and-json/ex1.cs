using System.Net;

using var client = new HttpClient(new FakeSky());
Console.WriteLine(await AskAsync("moon"));
Console.WriteLine(await AskAsync("memo"));
Console.WriteLine(await AskAsync("sun"));
Console.WriteLine(await AskAsync("comet"));

async Task<string> AskAsync(string page)
{
    using HttpResponseMessage response =
        await client.GetAsync($"https://sky.example/{page}");
    if (response.StatusCode == HttpStatusCode.NotFound)
    {
        return "その案内はない";
    }
    if (!response.IsSuccessStatusCode)
    {
        return "いまは使えない";
    }
    return await response.Content.ReadAsStringAsync();
}

class FakeSky : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        (HttpStatusCode code, string body) = request.RequestUri!.AbsolutePath switch
        {
            "/moon" => (HttpStatusCode.OK, "月は東の空"),
            // 203 も成功。中継したコンピューターが、本文に手を加えた印
            "/memo" => (HttpStatusCode.NonAuthoritativeInformation,
                "観測メモの短い版"),
            "/sun" => (HttpStatusCode.ServiceUnavailable, "点検中のページ"),
            _ => (HttpStatusCode.NotFound, "見つからないページ"),
        };
        var response = new HttpResponseMessage(code)
        {
            Content = new StringContent(body)
        };
        return Task.FromResult(response);
    }
}
