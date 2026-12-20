using System.Net;
using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};
using var client = new HttpClient(new FakeSky());
Console.WriteLine(await DescribeAsync("north"));
Console.WriteLine(await DescribeAsync("east"));
Console.WriteLine(await DescribeAsync("south"));
Console.WriteLine(await DescribeAsync("west"));

async Task<string> DescribeAsync(string place)
{
    using HttpResponseMessage response =
        await client.GetAsync($"https://sky.example/{place}");
    if (!response.IsSuccessStatusCode)
    {
        return $"{place}: 番号 {(int)response.StatusCode}";
    }

    string json = await response.Content.ReadAsStringAsync();
    try
    {
        SkyReport? report = JsonSerializer.Deserialize<SkyReport>(json, options);
        if (report is null)
        {
            return $"{place}: 中身なし";
        }
        // 型に直せても、あり得ない量のことがある
        if (report.Cloud < 0 || report.Cloud > 100)
        {
            return $"{place}: 雲の量が範囲外";
        }
        return $"{place}: 雲 {report.Cloud} %";
    }
    catch (JsonException)
    {
        return $"{place}: 本文を読めない";
    }
}

class SkyReport
{
    public required int Cloud { get; init; }
}

class FakeSky : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        string path = request.RequestUri!.AbsolutePath;
        if (path == "/west")
        {
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.NotFound));
        }
        string body = path switch
        {
            "/north" => """{"cloud":20}""",
            "/east" => """{"cloud":500}""",
            _ => "工事中です",
        };
        var response = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(body)
        };
        return Task.FromResult(response);
    }
}
