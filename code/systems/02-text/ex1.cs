using System.Globalization;
using System.Text;

string[] words = ["Hi", "日本", "🍙🍙", "👍🏽"];
foreach (string w in words)
{
    int seen = new StringInfo(w).LengthInTextElements;
    int chars = w.Length;
    int bytes = Encoding.UTF8.GetByteCount(w);
    Console.WriteLine($"{w}: 見た目 {seen} / char {chars} / バイト {bytes}");
}
