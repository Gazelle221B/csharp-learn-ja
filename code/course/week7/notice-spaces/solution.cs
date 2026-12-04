using System.Text.RegularExpressions;

string notice = Console.ReadLine() ?? "";
string compact = Regex.Replace(notice, @"[ \t]+", " ");
string trimmed = Regex.Replace(compact, @"\A | \z", "");
Console.WriteLine(trimmed);
