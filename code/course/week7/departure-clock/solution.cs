using System.Text.RegularExpressions;

string time = Console.ReadLine() ?? "";
Match found = Regex.Match(time, @"\A(?<hour>[0-9]{2}):(?<minute>[0-9]{2})\z");
if (!found.Success)
{
    Console.WriteLine("時刻を確認してください");
    return;
}

int hour = int.Parse(found.Groups["hour"].Value);
int minute = int.Parse(found.Groups["minute"].Value);
if (hour > 23 || minute > 59)
{
    Console.WriteLine("時刻を確認してください");
    return;
}

Console.WriteLine($"出発は0時から{hour * 60 + minute}分後です");
