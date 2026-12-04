using System.Text.RegularExpressions;

string code = Console.ReadLine() ?? "";
bool valid = Regex.IsMatch(code, @"\AS-[0-9]{4}\z");
Console.WriteLine(valid ? "受付できます" : "番号を確認してください");
