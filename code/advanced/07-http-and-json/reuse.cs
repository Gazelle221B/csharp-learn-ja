using System.Net;

string[] places = ["north", "south", "east"];
foreach (string place in places)
{
    using var oneShot = new HttpClient(new FakeSky());
    await oneShot.GetStringAsync($"https://sky.example/{place}");
}
Console.WriteLine($"毎回作る: 届け係 {FakeSky.Made} 人");

FakeSky.Made = 0;
using var shared = new HttpClient(new FakeSky());
foreach (string place in places)
{
    await shared.GetStringAsync($"https://sky.example/{place}");
}
Console.WriteLine($"使い回す: 届け係 {FakeSky.Made} 人");

class FakeSky : HttpMessageHandler
{
    public static int Made;

    public FakeSky()
    {
        Made++;
    }

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var response = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("晴れ")
        };
        return Task.FromResult(response);
    }
}
