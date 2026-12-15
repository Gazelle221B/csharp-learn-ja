using System.Text.Json;

string[] inputs = { """{"count":1,"bag":true}""", "{}",
    """{"count":"2"}""", """{"count":4}""", """{"count":3}""" };
foreach (string json in inputs)
{
    using var doc = JsonDocument.Parse(json);
    var item = doc.RootElement;
    // TODO: 必須の個数が整数で、1〜3に入るか調べる
    bool ok = false;
    Console.WriteLine(ok ? "受付" : "確認");
}
