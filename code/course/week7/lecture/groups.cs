using System.Text.RegularExpressions;

Match found = Regex.Match("りんご:07箱", @"\A(?<item>[^:]+):(?<count>[0-9]{1,2})箱\z");
if (found.Success)
{
    string item = found.Groups["item"].Value;
    int count = int.Parse(found.Groups["count"].Value);
    Console.WriteLine($"品物={item}");
    Console.WriteLine($"個数={count}");
}
