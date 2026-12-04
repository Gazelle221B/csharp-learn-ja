using System.Text.RegularExpressions;

string note = "集合場所は青テント、箱は K-042 にあります。";
Match found = Regex.Match(note, @"K-[0-9]{3}");
if (found.Success)
{
    Console.WriteLine(found.Value);
}
else
{
    Console.WriteLine("箱番号なし");
}
