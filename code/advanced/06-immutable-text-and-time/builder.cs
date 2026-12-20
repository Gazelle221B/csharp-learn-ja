using System.Text;

string[] stars = ["ベガ", "アルタイル", "デネブ"];
var memo = new StringBuilder();
foreach (string star in stars)
{
    memo.Append("・");
    memo.AppendLine(star);
}
memo.Append($"合計 {stars.Length} 個");

string text = memo.ToString();
Console.WriteLine(text);
