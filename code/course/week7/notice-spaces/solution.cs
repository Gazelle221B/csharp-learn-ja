using System.Text.RegularExpressions;

string notice = Console.ReadLine() ?? "";
string compact = Regex.Replace(notice, @"[ \t]+", " ");
Console.WriteLine(compact.Trim(' '));
