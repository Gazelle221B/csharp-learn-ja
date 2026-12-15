using System.Text.Json;

string[] inputs = { """{"count":2}""", """{"count":"2"}""", "{}", "{" };
foreach (string json in inputs)
{
    try
    {
        using var doc = JsonDocument.Parse(json);
        var item = doc.RootElement;
        bool ok = item.ValueKind == JsonValueKind.Object
            && item.TryGetProperty("count", out var field)
            && field.ValueKind == JsonValueKind.Number
            && field.TryGetInt32(out int n) && n >= 1 && n <= 3;
        Console.WriteLine(ok ? "受け付け" : "個数を確認");
    }
    catch (JsonException)
    {
        Console.WriteLine("JSONを確認");
    }
}
