using System.Globalization;

string[] words = ["ねこ", "🐈", "👍🏽", "か\u3099"];
foreach (string w in words)
{
    // 画面で 1 文字に見えるまとまりの数
    int seen = new StringInfo(w).LengthInTextElements;
    Console.WriteLine($"{w}  見た目 {seen} / Length {w.Length}");
}
