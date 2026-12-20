using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var plain = new JsonSerializerOptions
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};
var web = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};

string json = """{"place":"North","cloud":20}""";
SkyReport? missed = JsonSerializer.Deserialize<SkyReport>(json, plain);
SkyReport? found = JsonSerializer.Deserialize<SkyReport>(json, web);

Console.WriteLine($"指定なし: 雲 {missed?.Cloud} %");
Console.WriteLine($"Web 用: 雲 {found?.Cloud} %");
Console.WriteLine(JsonSerializer.Serialize(found, web));

record SkyReport(string Place, int Cloud);
