using System.Text.RegularExpressions;

string card = Console.ReadLine() ?? "";
Match found = Regex.Match(card, @"\A(?<area>[A-Z]{1,2})-(?<number>[0-9]{1,3})\z");
if (!found.Success)
{
    Console.WriteLine("札を確認してください");
    return;
}

string area = found.Groups["area"].Value;
int number = int.Parse(found.Groups["number"].Value);
Console.WriteLine($"{area}棚 {number}番");
