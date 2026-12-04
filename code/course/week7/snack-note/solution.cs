using System.Text.RegularExpressions;

string note = Console.ReadLine() ?? "";
Match found = Regex.Match(note, @"[0-9]+袋");
Console.WriteLine(found.Success ? found.Value : "袋数なし");
