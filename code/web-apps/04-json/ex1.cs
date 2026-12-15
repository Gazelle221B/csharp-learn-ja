using System.Text.Json.Nodes;

foreach (int n in new[] { 1, 3 })
{
    var order = new JsonObject { ["bread"] = 9, ["count"] = n };
    string json = order.ToJsonString();
    Console.WriteLine(json);
}
