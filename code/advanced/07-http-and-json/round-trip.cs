using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var options = new JsonSerializerOptions
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};

var sent = new SkyReport("North", 20);
string json = JsonSerializer.Serialize(sent, options);
Console.WriteLine(json);

SkyReport? received = JsonSerializer.Deserialize<SkyReport>(json, options);
Console.WriteLine($"雲の量: {received?.Cloud} %");
Console.WriteLine($"同じ中身? {received == sent}");

record SkyReport(string Place, int Cloud);
