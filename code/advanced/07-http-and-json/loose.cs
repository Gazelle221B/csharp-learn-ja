using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver()
};

Show("""{"place":"North","cloud":20,"wind":3}""");
Show("""{"place":"North"}""");
Show("""{"place":null,"cloud":20}""");
Show("""{"place":"North","cloud":null}""");

void Show(string json)
{
    try
    {
        SkyReport? report = JsonSerializer.Deserialize<SkyReport>(json, options);
        Console.WriteLine($"{report?.Place ?? "(null)"} / {report?.Cloud} %");
    }
    catch (JsonException)
    {
        Console.WriteLine("読めない");
    }
}

record SkyReport(string Place, int Cloud);
