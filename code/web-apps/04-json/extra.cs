using System.Text.Json;

string[] inputs = { "{}", """{"bag":true,"note":"gift"}""",
    """{"bag":null}""" };
foreach (string json in inputs)
{
    using var doc = JsonDocument.Parse(json);
    if (!doc.RootElement.TryGetProperty("bag", out var bag))
        Console.WriteLine("袋なし");
    else if (bag.ValueKind == JsonValueKind.True)
        Console.WriteLine("袋あり");
    else if (bag.ValueKind == JsonValueKind.False)
        Console.WriteLine("袋なし");
    else
        Console.WriteLine("袋の指定を確認");
}
