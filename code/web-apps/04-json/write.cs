using System.Text.Json;
using System.Text.Json.Nodes;

int bread = 7;
int count = 2;
var order = new JsonObject { ["bread"] = bread, ["count"] = count };
string json = order.ToJsonString();
Console.WriteLine(json);
using var doc = JsonDocument.Parse(json);
int n = doc.RootElement.GetProperty("count").GetInt32();
Console.WriteLine($"受け取った個数 {n}");
