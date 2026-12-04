using System.Text.Json;

string json = """{"paper": 18, "ribbon": 7}""";
using JsonDocument stock = JsonDocument.Parse(json);

JsonElement root = stock.RootElement;
int paper = root.GetProperty("paper").GetInt32();
int ribbon = root.GetProperty("ribbon").GetInt32();

Console.WriteLine($"台紙 {paper} 枚 / リボン {ribbon} 本");
