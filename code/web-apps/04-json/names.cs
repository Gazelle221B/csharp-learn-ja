using System.Text.Json;

string[] forms = { """{"bread":7,"count":2}""", """{"count":2,"bread":7}""" };
foreach (string json in forms)
{
    using var doc = JsonDocument.Parse(json);
    Console.WriteLine(doc.RootElement.GetProperty("count").GetInt32());
}
