using System.Text.RegularExpressions;

string notice = "受付   青テント\t\t入口";
string compact = Regex.Replace(notice, @"[ \t]+", " ");
Console.WriteLine(compact);
Console.WriteLine(notice.Contains('\t') ? "元の文にはタブが残っています" : "タブなし");
