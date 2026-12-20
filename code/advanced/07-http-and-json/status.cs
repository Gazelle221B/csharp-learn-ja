using System.Net;

using var client = new HttpClient(new FakeSky());
string[] pages = ["tonight", "yesterday", "camera"];
foreach (string page in pages)
{
    using HttpResponseMessage response =
        await client.GetAsync($"https://sky.example/{page}");
    int number = (int)response.StatusCode;
    Console.WriteLine($"{page}: {number} 成功? {response.IsSuccessStatusCode}");
}

class FakeSky : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        // 頼まれた場所ごとに、返す番号を決めておく
        HttpStatusCode code = request.RequestUri!.AbsolutePath switch
        {
            "/tonight" => HttpStatusCode.OK,
            "/camera" => HttpStatusCode.ServiceUnavailable,
            _ => HttpStatusCode.NotFound,
        };
        return Task.FromResult(new HttpResponseMessage(code));
    }
}
