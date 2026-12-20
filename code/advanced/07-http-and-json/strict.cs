using System.Text.Json;
using System.Text.Json.Serialization.Metadata;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    TypeInfoResolver = new DefaultJsonTypeInfoResolver(),
    RespectNullableAnnotations = true
};

Show("""{"place":"North","cloud":20}""");
Show("""{"place":"North"}""");
Show("""{"place":null,"cloud":20}""");
Show("null");
Show("""{"place":"North","cloud":20,"note":"霧"}""");

void Show(string json)
{
    try
    {
        SkyReport? report = JsonSerializer.Deserialize<SkyReport>(json, options);
        if (report is null)
        {
            Console.WriteLine("中身がない");
            return;
        }
        Console.WriteLine($"雲 {report.Cloud} % / メモ {report.Note ?? "なし"}");
    }
    catch (JsonException)
    {
        Console.WriteLine("約束と違う");
    }
}

class SkyReport
{
    public required string Place { get; init; }
    public required int Cloud { get; init; }
    public string? Note { get; init; }
}
