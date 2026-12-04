using System.Text.Json;

string? input = Console.ReadLine();
if (input is null)
{
    Console.WriteLine("入力エラー");
    return;
}

try
{
    using JsonDocument stock = JsonDocument.Parse(input);
    JsonElement root = stock.RootElement;
    if (TryReadCount(root, "paper", out int paper)
        && TryReadCount(root, "ribbon", out int ribbon))
    {
        Console.WriteLine($"工作セット {Math.Min(paper, ribbon)} 組");
    }
    else
    {
        Console.WriteLine("入力エラー");
    }
}
catch (JsonException)
{
    Console.WriteLine("入力エラー");
}

static bool TryReadCount(JsonElement root, string key, out int count)
{
    count = 0;
    return root.ValueKind == JsonValueKind.Object
        && root.TryGetProperty(key, out JsonElement value)
        && value.ValueKind == JsonValueKind.Number
        && value.TryGetInt32(out count)
        && count >= 0 && count <= 200;
}
