using System.Net;

using var client = new HttpClient(new FakeSky());
string answer = await client.GetStringAsync("https://sky.example/tonight");
Console.WriteLine(answer);

// 外と通信する代わりに、決まった返事を渡す届け係
class FakeSky : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var response = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("今夜は晴れ")
        };
        return Task.FromResult(response);
    }
}
