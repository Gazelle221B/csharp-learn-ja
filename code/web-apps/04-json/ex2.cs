using System.Text.Json;

string[] inputs = { """{"count":1,"bag":true}""", "{}",
    """{"count":"2"}""", """{"count":4}""", """{"count":3}""" };
foreach (string json in inputs)
{
    using var doc = JsonDocument.Parse(json);
    var item = doc.RootElement;
    bool ok = item.TryGetProperty("count", out var field)
        && field.ValueKind == JsonValueKind.Number
        && field.TryGetInt32(out int n) && n >= 1 && n <= 3;
    Console.WriteLine(ok ? "受付" : "確認");
}
