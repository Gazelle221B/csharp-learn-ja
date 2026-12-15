using System.Globalization;
using System.Text;

string[] words = ["Hi", "日本", "🍙🍙", "👍🏽"];
foreach (string w in words)
{
    // TODO: 見た目の文字数、char の数、UTF-8 のバイト数を求める
    int seen = 0;
    int chars = 0;
    int bytes = 0;
    Console.WriteLine($"{w}: 見た目 {seen} / char {chars} / バイト {bytes}");
}
