using System.Text.RegularExpressions;

string[] notes = ["りんご:07箱", "りんご:00箱", "りんご:99箱", "りんご:多め箱"];
foreach (string note in notes)
{
    Console.WriteLine($"{note} → {Describe(note)}");
}

static string Describe(string note)
{
    Match found = Regex.Match(note, @"\A(?<item>[^:]+):(?<count>[0-9]{2})箱\z");
    if (!found.Success)
    {
        return "形式を確認";
    }

    int count = int.Parse(found.Groups["count"].Value);
    if (count < 1 || count > 20)
    {
        return "1〜20箱にしてください";
    }

    return $"{found.Groups["item"].Value}を{count}箱受け付けました";
}
